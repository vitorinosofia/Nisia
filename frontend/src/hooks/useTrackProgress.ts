import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

function storageKey(trackSlug: string) {
  return `nisia_track_progress_${trackSlug}`;
}

interface StoredProgress {
  completedSteps: string[];
  lastLessonId: string | null;
}

export function useTrackProgress(trackSlug: string) {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const persistRemote = useCallback(
    async (nextCompleted: string[], nextLastLessonId: string | null) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('track_progress').upsert(
        {
          user_id: user.id,
          track_slug: trackSlug,
          completed_steps: nextCompleted,
          last_lesson_id: nextLastLessonId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,track_slug' },
      );
    },
    [trackSlug],
  );

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      let localCompleted: string[] = [];
      let localLastLesson: string | null = null;

      const localRaw = localStorage.getItem(storageKey(trackSlug));
      if (localRaw) {
        try {
          const parsed = JSON.parse(localRaw) as StoredProgress | string[];
          if (Array.isArray(parsed)) {
            localCompleted = parsed;
          } else {
            localCompleted = Array.isArray(parsed.completedSteps) ? parsed.completedSteps : [];
            localLastLesson = parsed.lastLessonId ?? null;
          }
          if (active) {
            setCompletedSteps(localCompleted);
            setLastLessonId(localLastLesson);
          }
        } catch {
          // ignora JSON local inválido
        }
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user && active) {
        const { data } = await supabase
          .from('track_progress')
          .select('completed_steps, last_lesson_id')
          .eq('user_id', user.id)
          .eq('track_slug', trackSlug)
          .maybeSingle();

        if (data && active) {
          const remoteCompleted = Array.isArray(data.completed_steps)
            ? data.completed_steps
            : localCompleted;
          const remoteLastLesson = data.last_lesson_id ?? localLastLesson;
          setCompletedSteps(remoteCompleted);
          setLastLessonId(remoteLastLesson);
          localStorage.setItem(
            storageKey(trackSlug),
            JSON.stringify({ completedSteps: remoteCompleted, lastLessonId: remoteLastLesson }),
          );
        }
      }

      if (active) setLoading(false);
    }

    void load();
    return () => {
      active = false;
    };
  }, [trackSlug]);

  const setCurrentLesson = useCallback(
    (lessonId: string) => {
      setLastLessonId(lessonId);
      setCompletedSteps((currentCompleted) => {
        localStorage.setItem(
          storageKey(trackSlug),
          JSON.stringify({ completedSteps: currentCompleted, lastLessonId: lessonId }),
        );
        void persistRemote(currentCompleted, lessonId);
        return currentCompleted;
      });
    },
    [persistRemote, trackSlug],
  );

  const toggleStep = useCallback(
    async (stepId: string) => {
      setCompletedSteps((prev) => {
        const next = prev.includes(stepId)
          ? prev.filter((id) => id !== stepId)
          : [...prev, stepId];

        setLastLessonId((currentLast) => {
          const nextLast = currentLast ?? stepId;
          localStorage.setItem(
            storageKey(trackSlug),
            JSON.stringify({ completedSteps: next, lastLessonId: nextLast }),
          );
          void persistRemote(next, nextLast);
          return nextLast;
        });

        return next;
      });
    },
    [persistRemote, trackSlug],
  );

  return { completedSteps, lastLessonId, setCurrentLesson, toggleStep, loading };
}