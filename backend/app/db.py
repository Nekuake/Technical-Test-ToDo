from sqlalchemy import create_engine

from app.tools.config import DATABASE_URL

engine = create_engine(DATABASE_URL)
