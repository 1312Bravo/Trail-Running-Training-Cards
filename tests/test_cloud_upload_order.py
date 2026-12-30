from __future__ import annotations

import tempfile
import unittest
from dataclasses import replace
from pathlib import Path
from unittest.mock import patch

from training_cards import cloud_store
from training_cards.cloud_config import GOOGLE_DRIVE_LIBRARY
from training_cards.json_store import (
    CARD_LIBRARY_INDEX_FILE_NAME,
    DISPLAY_CONFIG_FILE_NAME,
    LIBRARY_BUNDLE_FILE_NAME,
    MACRO_MEZZO_REUSE_FILE_NAME,
    MANIFEST_FILE_NAME,
    MEZZO_MICRO_REUSE_FILE_NAME,
    MICRO_SESSION_REUSE_FILE_NAME,
)


ROOT_FILES = (
    MANIFEST_FILE_NAME,
    DISPLAY_CONFIG_FILE_NAME,
    MACRO_MEZZO_REUSE_FILE_NAME,
    MEZZO_MICRO_REUSE_FILE_NAME,
    MICRO_SESSION_REUSE_FILE_NAME,
    CARD_LIBRARY_INDEX_FILE_NAME,
    LIBRARY_BUNDLE_FILE_NAME,
)


class RecordingDriveClient:
    def __init__(self, config, fail_on: str | None = None):
        self.config = config
        self.fail_on = fail_on
        self.writes: list[str] = []

    def list_folder(self, folder_id):
        if folder_id == self.config.root_folder_id:
            return [cloud_store.DriveItem(f"id:{name}", name, "file") for name in ROOT_FILES]
        for level, level_id in self.config.card_type_folder_ids.items():
            if folder_id == level_id:
                return [cloud_store.DriveItem(f"profile:{level}", "mainstream_endurance", "folder")]
            if folder_id == f"profile:{level}":
                name = f"{level}-card.json"
                return [cloud_store.DriveItem(f"id:{name}", name, "file")]
        raise AssertionError(f"Unexpected folder: {folder_id}")

    def update_file(self, file_id, local_path, mime_type):
        name = local_path.name
        assert file_id == f"id:{name}"
        assert mime_type == "application/json"
        self.writes.append(name)
        if name == self.fail_on:
            raise RuntimeError(f"Transfer failed: {name}")

    def upload_file(self, local_path, folder_id, file_name, mime_type):
        raise AssertionError(f"Existing file was unexpectedly created: {file_name}")


class CloudUploadOrderTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        cache_dir = Path(self.temp_dir.name)
        self.config = replace(GOOGLE_DRIVE_LIBRARY, local_cache_dir=cache_dir)
        for name in ROOT_FILES:
            (cache_dir / name).write_text("{}", encoding="utf-8")
        for level in self.config.card_type_folder_ids:
            path = cache_dir / "cards" / level / "mainstream_endurance" / f"{level}-card.json"
            path.parent.mkdir(parents=True)
            path.write_text("{}", encoding="utf-8")

        for name, result in (
            ("load_cached_cloud_library", []),
            ("validate_pathway_publish_ready", None),
            ("refresh_library_bundle", None),
        ):
            patcher = patch.object(cloud_store, name, return_value=result)
            patcher.start()
            self.addCleanup(patcher.stop)

    def test_card_uploads_precede_metadata_and_bundle(self):
        cases = (
            (cloud_store.upload_cached_library, ("macro", "mezzo", "micro", "session")),
            (cloud_store.upload_cached_mezzo_library, ("mezzo",)),
            (cloud_store.upload_cached_micro_library, ("micro",)),
            (cloud_store.upload_cached_session_library, ("session",)),
        )
        for upload, levels in cases:
            with self.subTest(upload=upload.__name__):
                client = RecordingDriveClient(self.config)
                upload(client, self.config)
                self.assertEqual(
                    client.writes,
                    [f"{level}-card.json" for level in levels] + list(ROOT_FILES),
                )

    def test_root_only_uploads_metadata_before_bundle(self):
        client = RecordingDriveClient(self.config)
        cloud_store.upload_cached_root_metadata(client, self.config)
        self.assertEqual(client.writes, list(ROOT_FILES))

    def test_card_failure_leaves_metadata_and_bundle_unwritten(self):
        client = RecordingDriveClient(self.config, fail_on="mezzo-card.json")
        with self.assertRaisesRegex(RuntimeError, "mezzo-card.json"):
            cloud_store.upload_cached_library(client, self.config)
        self.assertEqual(client.writes, ["macro-card.json", "mezzo-card.json"])

    def test_metadata_failure_leaves_bundle_unwritten(self):
        client = RecordingDriveClient(self.config, fail_on=MANIFEST_FILE_NAME)
        with self.assertRaisesRegex(RuntimeError, MANIFEST_FILE_NAME):
            cloud_store.upload_cached_session_library(client, self.config)
        self.assertEqual(client.writes, ["session-card.json", MANIFEST_FILE_NAME])


if __name__ == "__main__":
    unittest.main()
