-- Ge'ez audio for the sung entries of Parts 1-7, as slices of one YouTube
-- video: "Kidasse in Liturgical Ge'ez" (YaiYslvtYg4). The reader plays each
-- slice in YouTube's own embedded player; nothing is downloaded or stored but
-- the video id and the times. The owner asked for this (2026-12-30), for the
-- sung entries only, not the readings.
--
-- The times were read from the video's on-screen text: each entry starts when
-- its slide comes up and ends when the screen next changes. Where one slide
-- shows several entries (a call and its response), each of them gets that
-- slide's whole span. Entries that never appear on screen have no clip.
--
-- Additive only: a new table and new rows. Safe to run twice.

CREATE TABLE IF NOT EXISTS "lt_entry_audio_clips" (
    "id" SERIAL NOT NULL,
    "placement_id" INTEGER NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'geez',
    "youtube_video_id" TEXT NOT NULL,
    "start_seconds" INTEGER NOT NULL,
    "end_seconds" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "lt_entry_audio_clips_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "lt_entry_audio_clips_placement_id_language_youtube_video_id_key"
    ON "lt_entry_audio_clips"("placement_id", "language", "youtube_video_id");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'lt_entry_audio_clips_placement_id_fkey') THEN
    ALTER TABLE "lt_entry_audio_clips" ADD CONSTRAINT "lt_entry_audio_clips_placement_id_fkey"
      FOREIGN KEY ("placement_id") REFERENCES "lt_text_placements"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- (placement id, start second, end second). Only placements that are still
-- sung entries of Parts 1-7 are filled.
INSERT INTO "lt_entry_audio_clips" ("placement_id", "language", "youtube_video_id", "start_seconds", "end_seconds")
SELECT v.pid, 'geez', 'YaiYslvtYg4', v.s, v.e
FROM (VALUES
  (1, 44, 74),
  (4, 74, 154),
  (6, 154, 176),
  (11, 258, 288),
  (12, 362, 392),
  (13, 392, 422),
  (14, 392, 422),
  (15, 422, 460),
  (16, 422, 460),
  (17, 460, 558),
  (18, 558, 582),
  (19, 558, 582),
  (20, 582, 598),
  (21, 582, 598),
  (23, 678, 740),
  (25, 740, 772),
  (26, 740, 772),
  (27, 772, 794),
  (28, 772, 794),
  (29, 802, 832),
  (30, 832, 866),
  (31, 866, 872),
  (32, 866, 872),
  (36, 889, 930),
  (37, 889, 930),
  (38, 1168, 1188),
  (39, 1168, 1188),
  (40, 1188, 1204),
  (41, 1188, 1204),
  (42, 1204, 1320),
  (43, 1204, 1320),
  (44, 1320, 1346),
  (45, 1320, 1346),
  (46, 1346, 1402),
  (47, 1346, 1402),
  (48, 1346, 1402),
  (49, 1402, 1460),
  (50, 1460, 1480),
  (51, 1460, 1480),
  (52, 1480, 1500),
  (53, 1480, 1500),
  (58, 1556, 1608),
  (59, 1608, 1630),
  (60, 1608, 1630),
  (61, 1630, 1648),
  (62, 1630, 1648),
  (63, 1670, 1708),
  (64, 1708, 1728),
  (65, 1708, 1728),
  (66, 1728, 1744),
  (67, 1728, 1744),
  (68, 1782, 1800),
  (69, 1800, 1824),
  (70, 1824, 1842),
  (71, 1842, 1848),
  (72, 1842, 1848),
  (75, 1930, 1942),
  (76, 1942, 1958),
  (77, 1958, 1972),
  (78, 1972, 1982),
  (79, 1982, 1990),
  (80, 1990, 2000),
  (81, 2000, 2010),
  (82, 2010, 2022),
  (83, 2022, 2030),
  (84, 2030, 2040),
  (85, 2040, 2054),
  (86, 2054, 2080),
  (90, 2080, 2118),
  (91, 2080, 2118),
  (92, 2118, 2128),
  (93, 2128, 2146),
  (94, 2146, 2158),
  (95, 2158, 2174),
  (96, 2174, 2192),
  (97, 2174, 2192),
  (98, 2192, 2212),
  (99, 2192, 2212),
  (100, 2192, 2212),
  (102, 2212, 2226),
  (103, 2226, 2238),
  (105, 2358, 2398),
  (106, 2358, 2398),
  (107, 2398, 2408),
  (108, 2398, 2408),
  (109, 2398, 2408),
  (110, 2408, 2414),
  (111, 2408, 2414),
  (112, 2414, 2438),
  (113, 2414, 2438),
  (114, 2438, 2454),
  (115, 2438, 2454),
  (117, 2482, 2546),
  (118, 2482, 2546),
  (132, 3228, 3260),
  (133, 3228, 3260),
  (134, 3228, 3260),
  (135, 3260, 3284),
  (136, 3260, 3284),
  (137, 3284, 3314),
  (138, 3314, 3336),
  (139, 3314, 3336),
  (140, 3314, 3336),
  (141, 3336, 3350),
  (142, 3336, 3350),
  (144, 3350, 3398),
  (145, 3350, 3398),
  (146, 3350, 3398),
  (149, 3398, 3624)
) AS v(pid, s, e)
JOIN "lt_text_placements" p ON p."id" = v.pid AND p."section_id" BETWEEN 1 AND 7
JOIN "lt_liturgical_texts" t ON t."id" = p."text_id" AND t."kind" = 'melody'
ON CONFLICT ("placement_id", "language", "youtube_video_id") DO NOTHING;
