#include <arpa/inet.h>
#include <ctype.h>
#include <netinet/in.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <unistd.h>

#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <deque>
#include <fstream>
#include <map>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

#include "HCISUPAlarm.h"
#include "HCISUPCMS.h"
#include "HCISUPPublic.h"
#include "HCISUPStream.h"
#include "httplib.h"

// EcosHR Mustaqil ISUP 5.0 (EHome 5.0) Bridge Server
// CRM yoki boshqa loyihalardan butunlay mustaqil: portlar 7670 (CMS), 7671 (Alarm), 7672 (Stream), 8109 (HTTP)

static std::string GetEnvOrDefault(const char *name, const char *defVal) {
    const char *v = getenv(name);
    return (v && v[0]) ? std::string(v) : std::string(defVal);
}

static int GetEnvIntOrDefault(const char *name, int defVal) {
    const char *v = getenv(name);
    if (!v || !v[0]) return defVal;
    int parsed = atoi(v);
    return parsed > 0 ? parsed : defVal;
}

static std::string g_isupKey;
static std::string g_publicIp;
static int g_cmsPort = 7670;
static int g_alarmPort = 7671;
static int g_streamPort = 7672;
static int g_httpPort = 8109;
static std::string g_webhookHost = "hr-api";
static int g_webhookPort = 5000;
static std::string g_webhookPath = "/api/events/webhook";
static std::string g_staticRoot = "/app/static";
static std::string g_sdkLibDir = "/app/isup_bridge/sdk/lib";

std::mutex g_deviceMapMutex;
std::mutex g_isapiExecutionMutex;

struct DeviceInfoRecord {
    LONG lUserID;
    std::string deviceID;
    std::string serial;
    time_t connectedAt;
};

std::map<LONG, DeviceInfoRecord> g_connectedDevices;
std::map<std::string, LONG> g_devLookup; // lowercase deviceID & serial -> lUserID

std::atomic<LONG> g_lastUserID{-1};

static std::string ToLowerTrim(std::string s) {
    while (!s.empty() && isspace((unsigned char)s.front())) s.erase(s.begin());
    while (!s.empty() && isspace((unsigned char)s.back())) s.pop_back();
    std::transform(s.begin(), s.end(), s.begin(), ::tolower);
    return s;
}

static std::string EscapeJson(const std::string &in) {
    std::string out;
    out.reserve(in.size() + 8);
    for (char c : in) {
        if (c == '"') out += "\\\"";
        else if (c == '\\') out += "\\\\";
        else if (c == '\n') out += "\\n";
        else if (c == '\r') out += "\\r";
        else out += c;
    }
    return out;
}

static void EnsureDir(const std::string &path) {
    std::string cmd = "mkdir -p \"" + path + "\"";
    system(cmd.c_str());
}

// ─── Stream Preview Callback ───
void CALLBACK DataCB(LONG iPreviewHandle, NET_EHOME_PREVIEW_CB_MSG *pPreviewCBMsg, void *pUserData) {
    (void)iPreviewHandle;
    (void)pPreviewCBMsg;
    (void)pUserData;
}

BOOL CALLBACK NewLinkCB(LONG lLinkHandle, NET_EHOME_NEWLINK_CB_MSG *pNewLinkCBMsg, void *pUserData) {
    (void)lLinkHandle;
    (void)pUserData;
    if (pNewLinkCBMsg) {
        pNewLinkCBMsg->fnPreviewDataCB = DataCB;
        pNewLinkCBMsg->byStreamFormat = 1;
    }
    return TRUE;
}

static std::string UrlEncode(const std::string &value) {
    std::string out;
    char hex[] = "0123456789ABCDEF";
    for (unsigned char c : value) {
        if (isalnum(c) || c == '-' || c == '_' || c == '.' || c == '~') {
            out += (char)c;
        } else {
            out += '%';
            out += hex[(c >> 4) & 0xF];
            out += hex[c & 0xF];
        }
    }
    return out;
}

// ─── Forward ISUP Alarm Events straight to EcosHR hr-api Webhook ───
static void ForwardWebhookAsync(std::string payload, std::string contentType, std::string serial) {
    std::thread([payload = std::move(payload), contentType = std::move(contentType), serial = std::move(serial)]() {
        try {
            httplib::Client cli(g_webhookHost, g_webhookPort);
            cli.set_connection_timeout(3, 0);
            cli.set_read_timeout(5, 0);
            std::string target = g_webhookPath;
            if (!serial.empty()) {
                target += "?serial=" + UrlEncode(serial);
            }
            auto res = cli.Post(target.c_str(), payload, contentType.c_str());
            if (!res) {
                printf("[-] Webhook forward failed (no response) serial=%s\n", serial.c_str());
            } else {
                printf("[->] Webhook forwarded serial=%s status=%d\n", serial.c_str(), res->status);
            }
            fflush(stdout);
        } catch (...) {
            printf("[-] Webhook forward exception\n");
        }
    }).detach();
}

BOOL CALLBACK AlarmCB(LONG iHandle, NET_EHOME_ALARM_MSG *pAlarmMsg, void *pUser) {
    (void)iHandle;
    (void)pUser;
    if (!pAlarmMsg) return TRUE;

    std::string serial = std::string(pAlarmMsg->sSerialNumber);
    if (pAlarmMsg->dwAlarmType == EHOME_ISAPI_ALARM && pAlarmMsg->pAlarmInfo) {
        auto *isapiInfo = (NET_EHOME_ALARM_ISAPI_INFO *)pAlarmMsg->pAlarmInfo;
        if (isapiInfo->pAlarmData && isapiInfo->dwAlarmDataLen > 0) {
            std::string alarmBody(isapiInfo->pAlarmData, isapiInfo->dwAlarmDataLen);
            std::string ctype = (isapiInfo->byDataType == 1) ? "application/xml" : "application/json";

            // Save captured JPEG snapshots if attached
            if (isapiInfo->byPicturesNumber > 0 && isapiInfo->pPicPackData) {
                auto *pics = (NET_EHOME_ALARM_ISAPI_PICDATA *)isapiInfo->pPicPackData;
                for (int i = 0; i < isapiInfo->byPicturesNumber; i++) {
                    if (pics[i].pPicData && pics[i].dwPicLen > 0) {
                        std::string fname = g_staticRoot + "/uploads/events/isup_" + std::to_string((long)time(nullptr)) + "_" + std::to_string(i) + ".jpg";
                        FILE *fp = fopen(fname.c_str(), "wb");
                        if (fp) {
                            fwrite(pics[i].pPicData, 1, pics[i].dwPicLen, fp);
                            fclose(fp);
                        }
                    }
                }
            }
            ForwardWebhookAsync(alarmBody, ctype, serial);
        }
    } else if (pAlarmMsg->pXmlBuf && pAlarmMsg->dwXmlBufLen > 0) {
        std::string xmlBody((char *)pAlarmMsg->pXmlBuf, pAlarmMsg->dwXmlBufLen);
        ForwardWebhookAsync(xmlBody, "application/xml", serial);
    }
    return TRUE;
}

// ─── CMS Register Callback ───
BOOL CALLBACK RegisterCB(LONG lUserID, DWORD dwDataType, void *pOutBuffer, DWORD dwOutLen, void *pInBuffer, DWORD dwInLen, void *pUser) {
    (void)pUser;
    if (dwDataType == 3) { // ENUM_DEV_AUTH
        std::string devId, serial;
        if (pOutBuffer && dwOutLen >= sizeof(NET_EHOME_DEV_REG_INFO_V12)) {
            auto *pDev = (NET_EHOME_DEV_REG_INFO_V12 *)pOutBuffer;
            devId = (char *)pDev->struRegInfo.byDeviceID;
            serial = (char *)pDev->struRegInfo.sDeviceSerial;
            printf("[+] EcosHR ISUP Auth: DevID='%s', Serial='%s'\n", devId.c_str(), serial.c_str());
        }
        if (pInBuffer && dwInLen > 0) {
            memset(pInBuffer, 0, dwInLen);
            strncpy((char *)pInBuffer, g_isupKey.c_str(), dwInLen - 1);
        }
        fflush(stdout);
        return TRUE;
    } else if (dwDataType == 4) { // ENUM_DEV_SESSIONKEY
        auto *pDev = (NET_EHOME_DEV_REG_INFO_V12 *)pOutBuffer;
        if (pDev) {
            printf("[+] EcosHR ISUP SessionKey Matched: DevID=%s\n", pDev->struRegInfo.byDeviceID);
            NET_EHOME_DEV_SESSIONKEY sk = {0};
            memcpy(sk.sDeviceID, pDev->struRegInfo.byDeviceID, sizeof(sk.sDeviceID));
            memcpy(sk.sSessionKey, pDev->struRegInfo.bySessionKey, sizeof(sk.sSessionKey));
            NET_ECMS_SetDeviceSessionKey(&sk);
            NET_EALARM_SetDeviceSessionKey(&sk);
        }
        fflush(stdout);
        return TRUE;
    } else if (dwDataType == 5) { // ENUM_DEV_DAS_REQ
        std::string das = "{\"Type\":\"DAS\",\"DasInfo\":{\"Address\":\"" + g_publicIp + "\",\"Domain\":\"\",\"ServerID\":\"\",\"Port\":" + std::to_string(g_cmsPort) + "}}";
        if (pInBuffer && dwInLen > 0) {
            memset(pInBuffer, 0, dwInLen);
            strncpy((char *)pInBuffer, das.c_str(), dwInLen - 1);
        }
        fflush(stdout);
        return TRUE;
    } else if (dwDataType == 0) { // ENUM_DEV_ON
        auto *pDevInfo = (NET_EHOME_DEV_REG_INFO *)pOutBuffer;
        std::string devId, serial;
        if (pDevInfo) {
            if (pDevInfo->byDeviceID[0]) devId = (char *)pDevInfo->byDeviceID;
            if (pDevInfo->sDeviceSerial[0]) serial = (char *)pDevInfo->sDeviceSerial;
        }
        {
            std::lock_guard<std::mutex> lock(g_deviceMapMutex);
            g_lastUserID = lUserID;
            DeviceInfoRecord rec{lUserID, devId, serial, time(nullptr)};
            g_connectedDevices[lUserID] = rec;
            if (!devId.empty()) g_devLookup[ToLowerTrim(devId)] = lUserID;
            if (!serial.empty()) g_devLookup[ToLowerTrim(serial)] = lUserID;
        }
        printf("[✓] EcosHR Terminal ONLINE: lUserID=%ld DevID='%s' Serial='%s'\n", (long)lUserID, devId.c_str(), serial.c_str());
        if (pInBuffer) {
            auto *pServerInfo = (NET_EHOME_SERVER_INFO *)pInBuffer;
            pServerInfo->dwTimeOutCount = 6;
            pServerInfo->dwKeepAliveSec = 5;
        }
        fflush(stdout);
        return TRUE;
    } else if (dwDataType == 1) { // ENUM_DEV_OFF
        printf("[-] EcosHR Terminal OFFLINE: lUserID=%ld\n", (long)lUserID);
        {
            std::lock_guard<std::mutex> lock(g_deviceMapMutex);
            if (g_connectedDevices.count(lUserID)) {
                auto rec = g_connectedDevices[lUserID];
                g_devLookup.erase(ToLowerTrim(rec.deviceID));
                g_devLookup.erase(ToLowerTrim(rec.serial));
                g_connectedDevices.erase(lUserID);
            }
        }
        fflush(stdout);
        return TRUE;
    }
    return TRUE;
}

// ─── ISAPI Pass-through Helper ───
static bool ExecuteISAPI(LONG uid, const std::string &verb, const std::string &url, const std::string &inBody, std::string &outBody, DWORD &errCode) {
    if (uid < 0) {
        errCode = 1;
        return false;
    }
    std::lock_guard<std::mutex> execLock(g_isapiExecutionMutex);
    std::string fullUrl = verb + " " + url;
    std::vector<char> outBuf(256 * 1024, 0);
    std::vector<char> statusBuf(4096, 0);

    NET_EHOME_PTXML_PARAM pt = {0};
    pt.pRequestUrl = (void *)fullUrl.c_str();
    pt.dwRequestUrlLen = fullUrl.length();
    pt.pInBuffer = inBody.empty() ? nullptr : (void *)inBody.c_str();
    pt.dwInSize = inBody.length();
    pt.pOutBuffer = outBuf.data();
    pt.dwOutSize = outBuf.size() - 1;
    pt.pStatusBuffer = statusBuf.data();
    pt.dwStatusSize = statusBuf.size() - 1;

    BOOL ok = NET_ECMS_ISAPIPassThrough(uid, &pt);
    if (!ok) {
        errCode = NET_ECMS_GetLastError();
        return false;
    }
    outBody = std::string(outBuf.data());
    return true;
}

static void ParseMultipart(const std::string &body, std::string &metaJson, std::string &jpegData) {
    size_t firstLineEnd = body.find("\r\n");
    std::string boundary;
    if (firstLineEnd != std::string::npos && body.substr(0, 2) == "--") {
        boundary = body.substr(0, firstLineEnd);
    }
    if (boundary.empty()) {
        metaJson = body;
        return;
    }
    size_t cursor = 0;
    while ((cursor = body.find(boundary, cursor)) != std::string::npos) {
        cursor += boundary.length();
        if (body.substr(cursor, 2) == "--") break;
        if (body.substr(cursor, 2) == "\r\n") cursor += 2;
        size_t headerEnd = body.find("\r\n\r\n", cursor);
        if (headerEnd == std::string::npos) break;
        std::string headers = body.substr(cursor, headerEnd - cursor);
        size_t partStart = headerEnd + 4;
        size_t nextBoundary = body.find(boundary, partStart);
        if (nextBoundary == std::string::npos) break;
        size_t partEnd = nextBoundary;
        if (partEnd >= 2 && body.substr(partEnd - 2, 2) == "\r\n") partEnd -= 2;
        std::string partData = body.substr(partStart, partEnd - partStart);
        if (headers.find("application/json") != std::string::npos || headers.find("FaceDataRecord") != std::string::npos) {
            metaJson = partData;
        } else if (partData.size() > 2 && (uint8_t)partData[0] == 0xFF && (uint8_t)partData[1] == 0xD8) {
            jpegData = partData;
        }
        cursor = nextBoundary;
    }
}

static std::string ExtractFPID(const std::string &jsonStr) {
    size_t pos = jsonStr.find("FPID");
    if (pos == std::string::npos) return "";
    pos += 4;
    while (pos < jsonStr.size() && (jsonStr[pos] == ':' || jsonStr[pos] == '=' || jsonStr[pos] == '"' || jsonStr[pos] == '\\' || jsonStr[pos] == ' ' || jsonStr[pos] == '\'')) {
        pos++;
    }
    size_t start = pos;
    while (pos < jsonStr.size() && (isalnum((unsigned char)jsonStr[pos]) || jsonStr[pos] == '-' || jsonStr[pos] == '_')) {
        pos++;
    }
    return jsonStr.substr(start, pos - start);
}

static void StartHttpServer() {
    httplib::Server svr;
    svr.set_keep_alive_max_count(1);
    svr.set_keep_alive_timeout(1);
    svr.set_read_timeout(8, 0);
    svr.set_write_timeout(8, 0);
    svr.set_mount_point("/static", g_staticRoot.c_str());

    svr.Get("/health", [](const httplib::Request &, httplib::Response &res) {
        std::lock_guard<std::mutex> lock(g_deviceMapMutex);
        std::string body = "{\"success\":true,\"service\":\"ecoshr-isup-bridge\",\"cms_port\":" + std::to_string(g_cmsPort) +
                           ",\"alarm_port\":" + std::to_string(g_alarmPort) +
                           ",\"stream_port\":" + std::to_string(g_streamPort) +
                           ",\"connected\":" + std::to_string(g_connectedDevices.size()) + "}";
        res.set_content(body, "application/json");
    });

    svr.Get("/devices", [](const httplib::Request &, httplib::Response &res) {
        std::string json = "{\"devices\":[";
        {
            std::lock_guard<std::mutex> lock(g_deviceMapMutex);
            bool first = true;
            for (const auto &[uid, dev] : g_connectedDevices) {
                if (!first) json += ",";
                first = false;
                json += "{\"lUserID\":" + std::to_string(uid) + ",\"deviceID\":\"" + EscapeJson(dev.deviceID) +
                        "\",\"serial\":\"" + EscapeJson(dev.serial) + "\"}";
            }
        }
        json += "]}";
        res.set_content(json, "application/json");
    });

    auto handleISAPI = [](const httplib::Request &req, httplib::Response &res, const std::string &verb) {
        std::string path = req.path;
        if (req.has_param("format")) {
            path += "?format=" + req.get_param_value("format");
        }

        LONG targetUid = -1;
        std::string targetDev;
        if (req.has_param("devSerial")) targetDev = req.get_param_value("devSerial");
        else if (req.has_param("devId")) targetDev = req.get_param_value("devId");
        else if (req.has_param("serial")) targetDev = req.get_param_value("serial");

        if (!targetDev.empty()) {
            std::string key = ToLowerTrim(targetDev);
            std::lock_guard<std::mutex> lock(g_deviceMapMutex);
            if (g_devLookup.count(key)) {
                targetUid = g_devLookup[key];
            } else {
                for (const auto &[k, v] : g_devLookup) {
                    if (key.find(k) != std::string::npos || k.find(key) != std::string::npos) {
                        targetUid = v;
                        break;
                    }
                }
            }
        } else if (req.has_param("devIndex")) {
            targetUid = atol(req.get_param_value("devIndex").c_str());
        }

        if (targetUid < 0) {
            res.status = 503;
            res.set_content("{\"error\":\"Target device is offline or not specified\"}", "application/json");
            return;
        }

        std::string inBody = req.body;
        std::string condBody;
        if (!req.form.files.empty() || !req.form.fields.empty()) {
            for (const auto &[k, f] : req.form.fields) {
                if (k == "FaceDataRecord" || f.content.find("faceLibType") != std::string::npos) condBody = f.content;
                else if (f.content.size() > 2 && (uint8_t)f.content[0] == 0xFF && (uint8_t)f.content[1] == 0xD8) inBody = f.content;
            }
            for (const auto &[k, f] : req.form.files) {
                if (k == "FaceDataRecord" || f.content.find("faceLibType") != std::string::npos) condBody = f.content;
                else if (k == "img" || k == "faceImage" || (f.content.size() > 2 && (uint8_t)f.content[0] == 0xFF && (uint8_t)f.content[1] == 0xD8)) inBody = f.content;
            }
        } else if (!req.body.empty() && req.body.substr(0, 2) == "--") {
            ParseMultipart(req.body, condBody, inBody);
        }

        if (path.find("FDSetUp") != std::string::npos) {
            std::string fpid = ExtractFPID(condBody);
            if (fpid.empty()) fpid = ExtractFPID(inBody);
            bool isJpeg = (inBody.size() > 2 && (uint8_t)inBody[0] == 0xFF && (uint8_t)inBody[1] == 0xD8);
            if (isJpeg && !fpid.empty()) {
                std::string faceFile = g_staticRoot + "/uploads/faces/bridge_" + fpid + ".jpg";
                FILE *fp = fopen(faceFile.c_str(), "wb");
                if (fp) {
                    fwrite(inBody.data(), 1, inBody.size(), fp);
                    fclose(fp);
                }
                inBody = "{\"faceLibType\":\"blackFD\",\"FDID\":\"1\",\"FPID\":\"" + fpid +
                         "\",\"faceURL\":\"http://" + g_publicIp + ":" + std::to_string(g_httpPort) +
                         "/static/uploads/faces/bridge_" + fpid + ".jpg\"}";
                path = "/ISAPI/Intelligent/FDLib/FDSetUp?format=json";
            }
        }

        std::string outBody;
        DWORD err = 0;
        if (ExecuteISAPI(targetUid, verb, path, inBody, outBody, err)) {
            res.set_content(outBody.empty() ? "{\"statusCode\":1,\"statusString\":\"OK\"}" : outBody, "application/json");
        } else {
            res.status = 502;
            char errBuf[192];
            snprintf(errBuf, sizeof(errBuf), "{\"error\":\"ISAPI failed\",\"errorCode\":%u}", err);
            res.set_content(errBuf, "application/json");
        }
    };

    svr.Get(R"(/ISAPI/.*)", [handleISAPI](const httplib::Request &req, httplib::Response &res) { handleISAPI(req, res, "GET"); });
    svr.Put(R"(/ISAPI/.*)", [handleISAPI](const httplib::Request &req, httplib::Response &res) { handleISAPI(req, res, "PUT"); });
    svr.Post(R"(/ISAPI/.*)", [handleISAPI](const httplib::Request &req, httplib::Response &res) { handleISAPI(req, res, "POST"); });
    svr.Delete(R"(/ISAPI/.*)", [handleISAPI](const httplib::Request &req, httplib::Response &res) { handleISAPI(req, res, "DELETE"); });

    printf("[+] EcosHR HTTP ISAPI Bridge listening on 0.0.0.0:%d...\n", g_httpPort);
    fflush(stdout);
    svr.listen("0.0.0.0", g_httpPort);
}

int main() {
    g_isupKey = GetEnvOrDefault("ISUP_KEY", "Ecos2026");
    g_publicIp = GetEnvOrDefault("PUBLIC_IP", "62.169.27.106");
    g_cmsPort = GetEnvIntOrDefault("ISUP_CMS_PORT", 7670);
    g_alarmPort = GetEnvIntOrDefault("ISUP_ALARM_PORT", 7671);
    g_streamPort = GetEnvIntOrDefault("ISUP_STREAM_PORT", 7672);
    g_httpPort = GetEnvIntOrDefault("ISUP_HTTP_PORT", 8109);
    g_webhookHost = GetEnvOrDefault("WEBHOOK_HOST", "hr-api");
    g_webhookPort = GetEnvIntOrDefault("WEBHOOK_PORT", 5000);
    g_staticRoot = GetEnvOrDefault("STATIC_ROOT", "/app/static");
    g_sdkLibDir = GetEnvOrDefault("SDK_LIB_DIR", "/app/isup_bridge/sdk/lib");

    EnsureDir(g_staticRoot + "/uploads/faces");
    EnsureDir(g_staticRoot + "/uploads/events");

    std::string cryptoPath = g_sdkLibDir + "/libcrypto.so";
    std::string sslPath = g_sdkLibDir + "/libssl.so";
    NET_ECMS_SetSDKInitCfg(NET_EHOME_CMS_INIT_CFG_LIBEAY_PATH, (void *)cryptoPath.c_str());
    NET_ECMS_SetSDKInitCfg(NET_EHOME_CMS_INIT_CFG_SSLEAY_PATH, (void *)sslPath.c_str());
    NET_EALARM_SetSDKInitCfg(NET_EHOME_EALARM_INIT_CFG_LIBEAY_PATH, (void *)cryptoPath.c_str());
    NET_EALARM_SetSDKInitCfg(NET_EHOME_EALARM_INIT_CFG_SSLEAY_PATH, (void *)sslPath.c_str());

    NET_ECMS_Init();
    NET_EALARM_Init();
    NET_ESTREAM_Init();

    NET_EHOME_LISTEN_PREVIEW_CFG lcfg = {0};
    strcpy(lcfg.struIPAdress.szIP, "0.0.0.0");
    lcfg.struIPAdress.wPort = (WORD)g_streamPort;
    lcfg.fnNewLinkCB = NewLinkCB;
    lcfg.byLinkMode = 0;
    LONG hSms = NET_ESTREAM_StartListenPreview(&lcfg);
    printf("[+] EcosHR Stream Server listening on %d: Handle=%ld\n", g_streamPort, (long)hSms);

    NET_EHOME_ALARM_LISTEN_PARAM alarmCfg = {0};
    strcpy(alarmCfg.struAddress.szIP, "0.0.0.0");
    alarmCfg.struAddress.wPort = (WORD)g_alarmPort;
    alarmCfg.fnMsgCb = AlarmCB;
    alarmCfg.byProtocolType = 0;
    alarmCfg.dwKeepAliveSec = 10;
    alarmCfg.dwTimeOutCount = 3;
    LONG hAlarm = NET_EALARM_StartListen(&alarmCfg);
    printf("[+] EcosHR Alarm Server listening on %d: Handle=%ld\n", g_alarmPort, (long)hAlarm);

    BOOL bReq = TRUE;
    NET_ECMS_SetSDKLocalCfg(SESSIONKEY_REQ_MOD, &bReq);
    NET_EHOME_LOCAL_ACCESS_SECURITY sec = {0};
    sec.dwSize = sizeof(sec);
    sec.byAccessSecurity = 0;
    NET_ECMS_SetSDKLocalCfg(ACTIVE_ACCESS_SECURITY, &sec);
    NET_EHOME_SET_REREGISTER_MODE rereg = {0};
    rereg.dwSize = sizeof(rereg);
    rereg.dwReRegisterMode = 0;
    NET_ECMS_SetSDKLocalCfg(SET_REREGISTER_MODE, &rereg);
    NET_EHOME_SEND_PARAM sendp = {0};
    sendp.dwSize = sizeof(sendp);
    sendp.bySendTimes = 3;
    NET_ECMS_SetSDKLocalCfg(SEND_PARAM, &sendp);
    NET_EHOME_REGISTER_LISTEN_MODE lmode = {0};
    lmode.dwSize = sizeof(lmode);
    lmode.dwRegisterListenMode = REGISTER_LISTEN_MODE_ALL;
    NET_ECMS_SetSDKLocalCfg(REGISTER_LISTEN_MODE, &lmode);

    NET_EHOME_CMS_LISTEN_PARAM param = {0};
    strcpy(param.struAddress.szIP, "0.0.0.0");
    param.struAddress.wPort = (WORD)g_cmsPort;
    param.fnCB = RegisterCB;
    param.dwKeepAliveSec = 5;
    param.dwTimeOutCount = 6;

    LONG hCms = NET_ECMS_StartListen(&param);
    printf("[+] EcosHR CMS Server listening on %d: Handle=%ld (Key=%s)\n", g_cmsPort, (long)hCms, g_isupKey.c_str());
    fflush(stdout);
    if (hCms < 0) {
        printf("[-] NET_ECMS_StartListen failed: %u\n", NET_ECMS_GetLastError());
        return 1;
    }

    std::thread httpThread(StartHttpServer);
    httpThread.detach();

    while (1) {
        sleep(1);
    }

    NET_ESTREAM_StopListenPreview(hSms);
    NET_EALARM_StopListen(hAlarm);
    NET_ECMS_StopListen(hCms);
    NET_ESTREAM_Fini();
    NET_EALARM_Fini();
    NET_ECMS_Fini();
    return 0;
}
