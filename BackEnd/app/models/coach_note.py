from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.config.database import Base


class CoachNote(Base):
    __tablename__ = "coach_notes"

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

    match_id = Column(
        Integer,
        ForeignKey("matches.id"),
        nullable=True
    )

    note = Column(
        Text,
        nullable=False
    )

    category = Column(
        String,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    player = relationship(
        "Player",
        back_populates="notes"
    )

    match = relationship(
        "Match",
        back_populates="notes"
    )