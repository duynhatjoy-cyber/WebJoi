import { useState } from 'react';
import { BLOG_POSTS, I18N } from '../data/joiData';

export default function BlogSection({ lang }) {
  const t = I18N[lang];
  const [activePost, setActivePost] = useState(null);

  return (
    <>
      <section className="blog-section" id="blog">
        <div className="container">
          <h2 className="blog-heading">{t.blog_title}</h2>

          <div className="blog-grid">
            {BLOG_POSTS.map((post) => (
              <article
                className="blog-card"
                key={post.id}
                onClick={() => setActivePost(post)}
              >
                <div className="blog-media">
                  <img src={post.img} alt={post.title[lang]} loading="lazy" />
                  <div className="blog-badge-pill">{post.badge[lang]}</div>
                </div>

                <div className="blog-body">
                  <h3 className="blog-card-title">{post.title[lang]}</h3>
                  <p className="blog-card-excerpt">{post.excerpt[lang]}</p>

                  <div className="blog-card-footer">
                    <span className="blog-date">{post.date}</span>
                    <button
                      type="button"
                      className="blog-read-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePost(post);
                      }}
                    >
                      {t.blog_read_more}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activePost && (
        <div
          className="modal-backdrop open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePost(null);
          }}
        >
          <div className="blog-modal" role="dialog" aria-modal="true">
            <div className="blog-modal-media">
              <img src={activePost.img} alt={activePost.title[lang]} />
              <button
                type="button"
                className="blog-modal-close"
                onClick={() => setActivePost(null)}
                aria-label="Đóng"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="blog-modal-body">
              <span className="blog-modal-date">{activePost.date} • JOI HOSPITALITY</span>
              <h3 className="blog-modal-title">{activePost.badge[lang]}</h3>
              <p className="blog-modal-content">{activePost.content[lang]}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
