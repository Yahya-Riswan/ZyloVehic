import os

DB_USER = "2R4tC8vC1gTmTtQ.root"
DB_PASSWORD = "PlaX7x5aSmKnJ2Wp"
DB_HOST = "gateway01.ap-southeast-1.prod.aws.tidbcloud.com"
DB_PORT = "4000"

DATABASE_URL = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}"
MASTER_DB_NAME = "zylo_master"