from sqlalchemy import (
    Column,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import relationship

from app.config.database import Base


class Point(Base):
    __tablename__ = "points"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    match_id = Column(
        Integer,
        ForeignKey("matches.id"),
        nullable=False
    )

    serve_number = Column(
        Integer,
        nullable=False
    )

    serve_result = Column(
        String,
        nullable=False
    )

    rally_outcome = Column(
        String,
        nullable=True
    )

    rally_length = Column(
        Integer,
        nullable=True
    )

    match = relationship(
        "Match",
        back_populates="points"
    )