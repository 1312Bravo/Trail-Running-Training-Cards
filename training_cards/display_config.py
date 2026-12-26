from __future__ import annotations

from typing import Any


# Define how consumers should present the card library without owning card meaning.
def build_display_config(schema_version: str) -> dict[str, Any]:
    return {
        "display_config_version": "1.3.0",
        "schema_version": schema_version,
        "system_fields": [
            "id",
            "slug",
        ],
        "preview_fields": [
            "title",
            "card_type",
            "summary",
            "purpose",
            "suitable_levels",
            "philosophy_profile_ids",
            "tags",
        ],
        "preview_field_rules": {
            "summary": {
                "max_sentences": 1,
                "target_words": "12-22",
                "role": "Concise preview sentence for quick card comparison.",
            },
        },
        "detail_field_order": [
            "additional_information",
            "recommended_duration_weeks",
            "recommended_duration_days",
            "typical_duration",
            "timing_guidance",
            "placement_guidance",
            "session_family",
            "week_structure",
            "key_sessions",
            "load_pattern",
            "recovery_requirements",
            "goal_race_context",
            "training_profile",
            "expected_adaptations",
            "watchouts",
            "progression_rules",
            "regression_rules",
            "workout_blocks",
            "references",
        ],
        "field_labels": {
            "id": "Card ID",
            "slug": "Slug",
            "title": "Title",
            "card_type": "Planning level",
            "summary": "Summary",
            "purpose": "Purpose",
            "suitable_levels": "Suitable for",
            "philosophy_profile_ids": "Coaching philosophy",
            "tags": "Tags",
            "additional_information": "Additional information",
            "recommended_duration_weeks": "Recommended duration",
            "recommended_duration_days": "Recommended duration",
            "typical_duration": "Typical duration",
            "timing_guidance": "Timing guidance",
            "placement_guidance": "Placement guidance",
            "session_family": "Session family",
            "week_structure": "Week structure",
            "key_sessions": "Key sessions",
            "load_pattern": "Load pattern",
            "recovery_requirements": "Recovery requirements",
            "goal_race_context": "Goal race context",
            "training_profile": "Training profile",
            "expected_adaptations": "Expected adaptations",
            "watchouts": "Watchouts",
            "progression_rules": "Progression rules",
            "regression_rules": "Regression rules",
            "workout_blocks": "Workout guide",
            "references": "Linked cards",
        },
        "card_type_labels": {
            "macro": "Macro phases",
            "mezzo": "Mezzo blocks",
            "micro": "Micro weeks",
            "session": "Sessions",
        },
    }

