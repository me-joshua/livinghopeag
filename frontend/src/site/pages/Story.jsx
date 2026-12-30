import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Award, Check, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { Button, Eyebrow, Reveal, SectionHead, useOnScreen } from '../ui/motion';
import { scrollToEl } from '../ui/chrome';
import { markStoryDone } from '../learn/stories';
import * as DavidGoliath from '../learn/DavidGoliath';
import * as NoahsArk from '../learn/NoahsArk';
import * as Abraham from '../learn/Abraham';
import * as Daniel from '../learn/Daniel';
import * as PaulSilas from '../learn/PaulSilas';
import '../learn/learn.css';

/** Each story's scene components, by slug. */
const ART = { 'david-and-goliath': DavidGoliath, 'noahs-ark': NoahsArk, 'abrahams-call-and-test': Abraham, 'daniel-and-the-lions': Daniel, 'paul-and-silas': PaulSilas };

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Reads `text` aloud with the device's own voice while `on` is true. */
const useReadAloud = (on, text) => {
  useEffect(() => {
    if (!canSpeak || !on) return undefined;
    const say = new SpeechSynthesisUtterance(text);
    say.lang = 'en-GB';
    say.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(say);
    return () => window.speechSynthesis.cancel();
  }, [on, text]);
};

const Player = ({ story, onFinish }) => {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle → acting → done
  const [count, setCount] = useState(0);
  const [reading, setReading] = useState(false);
  const stage = useOnScreen();
  const touch = useRef(null);
  const total = story.scenes.length;
  const scene = story.scenes[index];
  const Art = ART[story.slug][scene.art];
  const last = index === total - 1;
  const text = phase === 'done' && scene.after ? scene.after : scene.text;

  const go = useCallback((i) => {
    if (i < 0 || i >= total) return;
    setIndex(i);
    setPhase('idle');
    setCount(0);
  }, [total]);
  const next = () => (last ? onFinish() : go(index + 1));
  // A scene that is fading out must not finish the one that replaced it.
  const current = useRef(0);
  current.current = index;
  const finishAction = () => { if (current.current === index) setPhase('done'); };

  useReadAloud(reading, `${phase === 'done' ? '' : `${scene.title}. `}${text}`);

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const r = stage.current.getBoundingClientRect();
      if (r.bottom < 120 || r.top > window.innerHeight - 120) return;
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, index, stage]);

  const onTouchStart = (e) => { touch.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current[0];
    const dy = e.changedTouches[0].clientY - touch.current[1];
    touch.current = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) go(index + (dx < 0 ? 1 : -1));
  };
  const pointerFrame = useRef(0);
  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(pointerFrame.current); // at most once per frame
    pointerFrame.current = requestAnimationFrame(() => {
      const el = stage.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty('--my', ((clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  };

  const hint = scene.hint && phase !== 'done' && (scene.count ? `${scene.hint} · ${count}/${scene.count}` : scene.hint);

  return (
    <div className="sl-player">
      <div className="sl-stage" ref={stage} onPointerMove={onPointerMove} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="sl-scene"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Art label={scene.label} phase={phase} onDone={finishAction} onProgress={setCount} />
          </motion.div>
        </AnimatePresence>
        {scene.action && phase === 'idle' && (
          <button key={scene.action} type="button" className="sl-action" onClick={() => setPhase('acting')}>{scene.action}</button>
        )}
        {canSpeak && (
          <button type="button" className={`sl-read ${reading ? 'is-on' : ''}`} onClick={() => setReading((v) => !v)} aria-pressed={reading}>
            {reading ? <Volume2 size={18} /> : <VolumeX size={18} />} Read to me
          </button>
        )}
        {hint && <span className="sl-hint" aria-hidden="true">{hint}</span>}
      </div>

      <div className="sl-panel glass">
        <div className="sl-dots">
          {story.scenes.map((s, i) => (
            <button key={s.title} type="button" className={i <= index ? 'is-on' : ''} aria-label={`Scene ${i + 1}: ${s.title}`} aria-current={i === index ? 'step' : undefined} onClick={() => go(i)} />
          ))}
        </div>
        <div className="sl-copy" aria-live="polite">
          <span className="sl-ref">{scene.ref}</span>
          <h2>{scene.title}</h2>
          <p>{text}</p>
          {scene.verse && (
            <blockquote>“{scene.verse}”<cite>{scene.verseRef}</cite></blockquote>
          )}
        </div>
        <div className="sl-controls">
          <button type="button" className="sl-round" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous scene"><ArrowLeft size={20} /></button>
          <button type="button" className="sl-next" onClick={next}>{last ? 'What it means' : 'Next'} <ArrowRight size={18} /></button>
        </div>
      </div>
    </div>
  );
};

const Quiz = ({ story }) => {
  const [answers, setAnswers] = useState({});
  const score = story.quiz.filter((q, i) => answers[i] === q.answer).length;
  const finished = Object.keys(answers).length === story.quiz.length;
  useEffect(() => { if (finished) markStoryDone(story.slug); }, [finished, story.slug]);

  return (
    <>
      <div className="quiz-grid">
        {story.quiz.map((q, i) => {
          const chosen = answers[i];
          const answered = chosen !== undefined;
          return (
            <Reveal key={q.q} delay={i * 0.08}>
              <fieldset className="quiz-card glass">
                <legend>{q.q}</legend>
                {q.options.map((o, oi) => {
                  const state = !answered ? '' : oi === q.answer ? 'is-right' : oi === chosen ? 'is-wrong' : 'is-dim';
                  return (
                    <button key={o} type="button" className={`quiz-option ${state}`} disabled={answered} onClick={() => setAnswers((a) => ({ ...a, [i]: oi }))}>
                      {o}{state === 'is-right' && <Check size={18} />}{state === 'is-wrong' && <X size={18} />}
                    </button>
                  );
                })}
                <p className="quiz-note" role="status">{answered && <><strong>{chosen === q.answer ? 'Yes! ' : 'Good try. '}</strong>{q.note}</>}</p>
              </fieldset>
            </Reveal>
          );
        })}
      </div>
      {finished && (
        <motion.div className="quiz-badge glass" role="status" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 16 }}>
          <span className="quiz-medal"><Award size={34} /></span>
          <div>
            <h3>{score === story.quiz.length ? story.cheer : 'Story complete!'}</h3>
            <p>You got {score} out of {story.quiz.length}. Who could you tell this story to this week?</p>
          </div>
          <button type="button" className="link-arrow" onClick={() => setAnswers({})}><RotateCcw size={16} /> Try again</button>
        </motion.div>
      )}
    </>
  );
};

export default function Story({ story }) {
  const after = useRef(null);
  return (
    <>
      <section className="sl-top container">
        <div className="sl-head">
          <Link to="/learn" className="link-arrow back"><ArrowLeft size={16} /> Learn Bible</Link>
          <h1>{story.title}</h1>
        </div>
        <Player story={story} onFinish={() => scrollToEl(after.current)} />
      </section>

      <section className="sl-after container" ref={after}>
        <SectionHead eyebrow="What it means" title={story.lessonHead[0]} accent={story.lessonHead[1]} />
        <div className="lesson-list">
          {story.lessons.map((l, i) => (
            <Reveal key={l.title} delay={i * 0.08} className="lesson">
              <h3>{l.title}</h3>
              <p>{l.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="sl-after container">
        <div className="quiz-head"><Reveal><Eyebrow>Quick quiz</Eyebrow></Reveal><h2>What do you remember?</h2></div>
        <Quiz story={story} />
        <div className="hero-actions">
          <Button to={story.read.to}>{story.read.label}</Button>
          <Button to="/learn" variant="ghost" icon={false}>Back to Learn Bible</Button>
        </div>
      </section>
    </>
  );
}
