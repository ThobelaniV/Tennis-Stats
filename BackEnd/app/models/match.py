from sqlalchemy import (
    Column,
    Date,
    ForeignKey,
    Integer,
    String,
)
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

    match_date = Column(
        Date,
        nullable=True
    )

    status = Column(
        String,
        nullable=False,
        default="SCHEDULED"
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

    notes = relationship(
        "CoachNote",
        back_populates="match",
        cascade="all, delete-orphan"
    )

    training_focus = relationship(
        "TrainingFocus",
        back_populates="match",
        cascade="all, delete-orphan"
    )