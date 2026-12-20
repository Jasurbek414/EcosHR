FROM debian:bookworm-slim

WORKDIR /app/isup_bridge

RUN apt-get update && apt-get install -y --no-install-recommends \
    g++ \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY ecoshr_isup_bridge.cpp .
COPY sdk ./sdk

RUN g++ -O2 -std=c++17 ecoshr_isup_bridge.cpp -o ecoshr_isup_bridge \
    -I./sdk/include \
    -L./sdk/lib \
    -Wl,-rpath,/app/isup_bridge/sdk/lib \
    -lHCISUPCMS -lHCISUPAlarm -lHCISUPStream -lhpr -lpthread

ENV LD_LIBRARY_PATH=/app/isup_bridge/sdk/lib
ENV SDK_LIB_DIR=/app/isup_bridge/sdk/lib

EXPOSE 7670/tcp 7670/udp 7671/tcp 7671/udp 7672/tcp 8109/tcp

CMD ["./ecoshr_isup_bridge"]
