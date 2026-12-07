import { z } from 'zod';

export const TrackSchema = z.object({
    id: z.number(),
    title: z.string(),
    artist: z.string(),
    duration: z.number(),
    size_mb: z.number(),
    encoded_audio: z.string(),
    cover: z.string().optional(),
});

export type Track = z.infer<typeof TrackSchema>;

export const TrackListSchema = z.array(TrackSchema);

export function fetchTracks(): Promise<Track[]> {
    return fetch('/api/tracks')
        .then((response) => response.json())
        .then((data) => TrackListSchema.parse(data));
}
