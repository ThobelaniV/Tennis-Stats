from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.config.database import Base


class Match(Base):
    __tablename__ = "matches"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    player_id = Column(
        Integer,
        ForeignKey("players.id"),
        nullable=False
    )

    opponent_name = Column(
        String,
        nullable=False
    )

    match_type = Column(
        String,
        nullable=False
    )

    court_surface = Column(
        String,
        nullable=False
    )

    player = relationship(
        "Player",
        back_populates="matches"
    )

    points = relationship(
        "Point",
        back_populates="match",
        cascade="all, delete-orphan"
    )