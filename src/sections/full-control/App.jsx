"use client";

import { useState, useRef, useLayoutEffect } from 'react';
import cards from './content.json';

function AccordionItem({ card, index, open, onToggle }) {
  const inner = useRef(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    if (!inner.current) return;
    const resize = () => setHeight(Math.ceil(inner.current?.getBoundingClientRect().height || 0));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(inner.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="accordion-item">
      <button
        type="button"
        className="accordion-trigger"
        aria-expanded={open}
        aria-controls={'control-panel-' + index}
        onClick={onToggle}
      >
        <span>{card.title}</span>
        <img
          className="control-plus"
          src="https://assets.21st.dev/42nd/studio/575f5c8d560f5801362de56616e3dadd48eecd2e6259b4d4fff40cd43fcb4c5d/assets/plus.svg"
          alt=""
        />
      </button>
      <div id={'control-panel-' + index} className="accordion-panel" aria-hidden={!open} style={{ maxHeight: open ? height : 0 }}>
        <div ref={inner} className="accordion-inner">
          <p>{card.text}</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState(0);
  return (
    <div id="control">
      <section className="full-control desktop" aria-label="투명한 통제권">
        <div className="container">
          <h2 className="control-title">
            투명한
            <br />
            통제권
          </h2>
          <div className="control-grid">
            {cards.map((card) => (
              <article className="control-card" key={card.title}>
                <div className="control-icon" dangerouslySetInnerHTML={{ __html: card.icon }} />
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="full-control mobile" aria-label="투명한 통제권">
        <div className="container">
          <h2 className="control-title">투명한 통제권</h2>
          <div className="accordion">
            {cards.map((card, index) => (
              <AccordionItem
                key={card.title}
                card={card}
                index={index}
                open={open === index}
                onToggle={() => setOpen(open === index ? null : index)}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
