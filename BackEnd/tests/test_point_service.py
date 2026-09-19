import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

from fastapi import HTTPException
from app.schemas.point import PointCreate
from app.services import point_service


class PointServiceTests(unittest.TestCase):
    def setUp(self):
        self.db = Mock()
        self.point = PointCreate(serve_number=1, serve_result="ACE")

    def test_create_checks_owner_and_serializes_payload(self):
        with patch.object(point_service.match_repository, "get_match_by_id", return_value=SimpleNamespace(status="LIVE")) as match, patch.object(point_service.point_repository, "create_point", return_value="saved") as create:
            self.assertEqual(point_service.create_point(self.db, 8, self.point, 42), "saved")
            match.assert_called_once_with(self.db, 8, 42)
            create.assert_called_once_with(self.db, 8, {"serve_number": 1, "serve_result": "ACE", "rally_outcome": None, "rally_length": None})

    def test_foreign_or_missing_match_rejects_reads_and_writes(self):
        with patch.object(point_service.match_repository, "get_match_by_id", return_value=None), patch.object(point_service.point_repository, "create_point") as create:
            for action in [lambda: point_service.create_point(self.db, 8, self.point, 42), lambda: point_service.get_match_points(self.db, 8, 42)]:
                with self.assertRaises(HTTPException) as error:
                    action()
                self.assertEqual(error.exception.status_code, 404)
            create.assert_not_called()

    def test_completed_match_rejects_new_points(self):
        with patch.object(point_service.match_repository, "get_match_by_id", return_value=SimpleNamespace(status="COMPLETED")), patch.object(point_service.point_repository, "create_point") as create:
            with self.assertRaises(HTTPException) as error:
                point_service.create_point(self.db, 8, self.point, 42)
            self.assertEqual(error.exception.status_code, 409)
            create.assert_not_called()

    def test_missing_point_is_not_a_successful_delete(self):
        with patch.object(point_service.point_repository, "delete_point", return_value=False) as delete:
            with self.assertRaises(HTTPException) as error:
                point_service.delete_point(self.db, 7, 42)
            self.assertEqual(error.exception.status_code, 404)
            delete.assert_called_once_with(self.db, 7, 42)

    def test_second_serve_double_fault_validation(self):
        with self.assertRaises(ValueError):
            PointCreate(serve_number=1, serve_result="DOUBLE_FAULT")
        self.assertEqual(PointCreate(serve_number=2, serve_result="DOUBLE_FAULT").serve_number, 2)


if __name__ == '__main__':
    unittest.main()
