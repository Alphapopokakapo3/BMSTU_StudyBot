FROM ubuntu:26.04
ENV TZ=Europe/Moscow \
    DEBIAN_FRONTEND=noninteractive
RUN apt update -y && apt upgrade -y
RUN apt install python3 python3-pip python3-venv -y
COPY . /app
WORKDIR /app
# Activate venv and install packages
RUN python3 -m venv .venv
ENV PATH="/app/.venv/bin:$PATH"
RUN pip3 install -r requirements.txt
RUN pip install gunicorn
# Run backend
# CMD ["python3", "-m", "webapp_backend"]
CMD ["gunicorn", "-w 4", "webapp_backend:create_app(False)"]