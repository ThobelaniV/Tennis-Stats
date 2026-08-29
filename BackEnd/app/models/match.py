from sqlalchemy import (
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Time,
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

    partner_name = Column(
        String,
        nullable=True
    )

    opponent_partner_name = Column(
        String,
        nullable=True
    )

    match_type = Column(
        String,
        nullable=False
    )

    court_surface = Column(
        String,
        nullable=False
    )

    location = Column(
        String,
        nullable=True
    )

    match_date = Column(
        Date,
        nullable=True
    )

    played_at = Column(
        DateTime,
        nullable=True
    )

    start_time = Column(
        Time,
        nullable=True
    )

    best_of = Column(
        Integer,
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