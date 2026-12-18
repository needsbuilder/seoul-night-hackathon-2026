"use client";

import React, { useState, useEffect, useRef } from 'react';
import data from './data.json';

function Arrow({ left = false }) {
  return (
    <svg className={left ? 'left' : ''} width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden="true">
      <path
        d="M7 .75 11.25 5 7 9.25M11 5H.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Card({ card, active, single }) {
  return (
    <article className={'agent-card' + (active ? ' active' : '') + (single ? ' single' : '')}>
      <div className="agent-media">
        <img className="agent-image" src={card.img} alt={card.title} />
        <div className="status-overlay">
          <span className="status-dot" aria-hidden="true">
            AI
          </span>
          <span className="status-text">{card.status}</span>
        </div>
      </div>
      <div className="card-content">
        <h3>{card.title}</h3>
        <p>{card.description}</p>
        <div className="card-bottom">
          <div className="integrations">
            {card.chips.slice(0, 2).map((chip) => (
              <span className="data-chip" key={chip}>
                {chip}
              </span>
            ))}
          </div>
          <a href={card.href} className="get-started" tabIndex={active ? 0 : -1}>
            체험하기 <Arrow />
          </a>
        </div>
      </div>
    </article>
  );
}

function Carousel({ cards, visible, index }) {
  const [pos, setPos] = useState(3);
  const [instant, setInstant] = useState(false);
  const [drag, setDrag] = useState(0);
  const dragStart = useRef(null);
  const dragTime = useRef(0);
  const moving = useRef(false);
  const box = useRef(null);
  const selected = ((pos % 3) + 3) % 3;

  function go(next) {
    if (moving.current) return;
    moving.current = true;
    setInstant(false);
    setPos(next);
  }

  function finish() {
    moving.current = false;
    if (pos < 3 || pos >= 6) {
      setInstant(true);
      setPos(selected + 3);
    }
  }

  const single = cards.length === 1;

  return (
    <div
      ref={box}
      className={'carousel' + (single ? ' for-single' : '')}
      role="region"
      aria-label={data.categories[index].title + ' 카드'}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(pos + 1);
        if (e.key === 'ArrowLeft') go(pos - 1);
      }}
    >
      {single ? (
        <Card card={cards[0]} active single />
      ) : (
        <>
          <div
            className="carousel-window"
            onPointerDown={(e) => {
              if (e.target.closest('a,button')) return;
              dragStart.current = e.clientX;
              dragTime.current = e.timeStamp;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (dragStart.current !== null) setDrag(e.clientX - dragStart.current);
            }}
            onPointerUp={(e) => {
              if (dragStart.current === null) return;
              const d = e.clientX - dragStart.current;
              dragStart.current = null;
              setDrag(0);
              if (Math.abs(d) > 40) {
                const elapsed = Math.max(16, e.timeStamp - dragTime.current);
                const steps = Math.min(2, Math.max(1, Math.round((Math.abs(d) + (Math.abs(d) / elapsed) * 600) / 384)));
                go(pos + (d < 0 ? steps : -steps));
              }
            }}
            onPointerCancel={() => {
              dragStart.current = null;
              setDrag(0);
            }}
          >
            <div
              className="track"
              onTransitionEnd={(e) => {
                if (e.target === e.currentTarget) finish();
              }}
              style={{
                transform: `translateX(calc((100% - 384px) / 2 - ${pos * 384}px + ${drag}px))`,
                transition: instant || drag ? 'none' : undefined,
              }}
            >
              {Array.from({ length: 9 }, (_, i) => (
                <div className="slide" key={i} aria-hidden={i !== pos}>
                  <Card card={cards[i % 3]} active={i === pos} />
                </div>
              ))}
            </div>
          </div>
          <div className="fade fade-left" />
          <div className="fade fade-right" />
          <button
            type="button"
            className="carousel-arrow previous"
            aria-label="이전 에이전트"
            onClick={() => go(pos - 1)}
            tabIndex={visible ? 0 : -1}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <path d="m15.5 .932-4.3 4.38 14.5 14.6-14.5 14.5 4.3 4.4 14.6-14.6 4.4-4.3-4.4-4.4z" />
            </svg>
          </button>
          <button
            type="button"
            className="carousel-arrow next"
            aria-label="다음 에이전트"
            onClick={() => go(pos + 1)}
            tabIndex={visible ? 0 : -1}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <path d="m15.5 .932-4.3 4.38 14.5 14.6-14.5 14.5 4.3 4.4 14.6-14.6 4.4-4.3-4.4-4.4z" />
            </svg>
          </button>
          <div className="pagination" role="tablist" aria-label="슬라이드 선택">
            {cards.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-label={`${i + 1}번 카드 보기`}
                aria-selected={selected === i}
                className={selected === i ? 'selected' : ''}
                onClick={() => go(pos + i - selected)}
                tabIndex={visible ? 0 : -1}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  const [category, setCategory] = useState(0);
  const [hover, setHover] = useState(false);
  const [inView, setInView] = useState(false);
  const [stopped, setStopped] = useState(false);
  const panel = useRef(null);

  useEffect(() => {
    if (!panel.current) return;
    const o = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0 }
    );
    o.observe(panel.current);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || hover || stopped) return;
    const id = setInterval(() => setCategory((c) => (c + 1) % 6), 6000);
    return () => clearInterval(id);
  }, [inView, hover, stopped]);

  return (
    <div id="use-cases">
      <section className="use-cases" aria-labelledby="use-cases-section-title">
        <h2 id="use-cases-section-title">골목 운영의 모든 순간에 맞는 에이전트</h2>
        <div className="panel">
          <div
            className="panel-layout"
            ref={panel}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
          >
            <div className="categories">
              {data.categories.map((item, i) => (
                <button
                  type="button"
                  className={'category category-' + i + (category === i ? ' open' : '')}
                  key={item.title}
                  aria-expanded={category === i}
                  aria-controls={'category-panel-' + i}
                  onClick={() => {
                    setStopped(true);
                    setCategory(i);
                  }}
                >
                  <span className="category-title">
                    <img
                      src="https://assets.21st.dev/42nd/studio/839916d1e04c7b6eac681d5957f0b68bdf733e0ed91a741875fb7944a4a19114/assets/69f1ec67e45f069c1fb5cca6_hp-agents-plus.svg"
                      alt=""
                    />
                    {item.title}
                  </span>
                  <span className="category-description">{item.description}</span>
                </button>
              ))}
            </div>
            <div className="carousels">
              {data.groups.map((cards, i) => (
                <div
                  key={i}
                  id={'category-panel-' + i}
                  className={'category-panel' + (category === i ? ' visible' : '')}
                  inert={category !== i ? true : undefined}
                >
                  <Carousel cards={cards} index={i} visible={category === i} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
