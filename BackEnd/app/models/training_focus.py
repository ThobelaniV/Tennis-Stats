from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.config.database import Base


class TrainingFocus(Base):
    __tablename__ = "training_focus"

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

    title = Column(
        String,
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    completed = Column(
        Boolean,
        nullable=False,
        default=False
    )

    created_at = Column(
        DateTime,
        nullable=False,
        default=datetime.utcnow
    )

    player = relationship(
        "Player",
        back_populates="training_focus"
    )

    match = relationship(
        "Match",
        back_populates="training_focus"
    )