from sqlalchemy import Column, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.config.database import Base


class Opponent(Base):
    __tablename__ = "opponents"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    name = Column(
        String(150),
        nullable=False
    )

    handedness = Column(
        String(20),
        nullable=True
    )

    notes = Column(
        Text,
        nullable=True
    )

    user = relationship(
        "User",
        back_populates="opponents"
    )

    matches = relationship(
        "Match",
        back_populates="opponent"
    )