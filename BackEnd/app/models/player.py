from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.config.database import Base


class Player(Base):
    __tablename__ = "players"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )

    first_name = Column(
        String,
        nullable=False
    )

    last_name = Column(
        String,
        nullable=False
    )

    age = Column(
        Integer,
        nullable=False
    )

    handedness = Column(
        String,
        nullable=True
    )

    sex = Column(
        String,
        nullable=True
    )

    height = Column(
        Integer,
        nullable=True
    )

    photo = Column(
        String,
        nullable=True
    )

    user = relationship(
        "User",
        back_populates="players"
    )

    matches = relationship(
        "Match",
        back_populates="player",
        cascade="all, delete-orphan"
    )

    notes = relationship(
        "CoachNote",
        back_populates="player",
        cascade="all, delete-orphan"
    )

    training_focus = relationship(
        "TrainingFocus",
        back_populates="player",
        cascade="all, delete-orphan"
    )