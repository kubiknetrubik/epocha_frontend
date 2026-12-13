import { useEffect, useRef, useState, type FC, type SyntheticEvent } from 'react';
import { Button, Spinner } from 'react-bootstrap';
import { useStore } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toProxyUrl } from '../api';
import { DEFAULT_VIDEO, formatDate, ROUTES, withBase } from '../Routes';
import { useAppDispatch, useAppSelector, type RootState } from '../store';
import { fetchArchaismDictFeed, likeArchaismDict } from '../store/archaismDictsSlice';

const onVideoError = (e: SyntheticEvent<HTMLVideoElement>) => {
  const video = e.currentTarget;
  if (!video.src.endsWith(DEFAULT_VIDEO)) {
    video.src = DEFAULT_VIDEO;
    void video.play().catch(() => undefined);
  }
};

const FeedPage: FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const { feed: dict, feedLoading, feedReady, error } = useAppSelector((state) => state.archaismDicts);
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);
  const [expanded, setExpanded] = useState(false);
  const loadedByNext = useRef<number | null>(null);

  useEffect(() => {
    setExpanded(false);
    if (!id) {
      if (!feedReady) return;
      void dispatch(fetchArchaismDictFeed({})).then(() => {
        const first = store.getState().archaismDicts.feed;
        if (first) {
          loadedByNext.current = first.id;
          navigate(`${ROUTES.FEED}/${first.id}`, { replace: true });
        }
      });
      return;
    }

    if (loadedByNext.current === Number(id)) {
      loadedByNext.current = null;
      return;
    }
    void dispatch(fetchArchaismDictFeed({ id: Number(id) }));
  }, [id, feedReady, dispatch, navigate, store]);

  const handleNext = async () => {
    if (!dict) return;
    const action = await dispatch(fetchArchaismDictFeed({ id: dict.id, next: true }));
    const next = store.getState().archaismDicts.feed;
    if (next && next.id !== dict.id) {
      loadedByNext.current = next.id;
      navigate(`${ROUTES.FEED}/${next.id}`);
    }
    else if (fetchArchaismDictFeed.rejected.match(action)) navigate(ROUTES.FEED);
  };

  const handleLike = () => {
    if (dict) void dispatch(likeArchaismDict({ id: dict.id, like: dict.liked ? 0 : 1 }));
  };


  const loading = !id || feedLoading || (dict ? dict.id !== Number(id) : !error);

  if (loading) {
    return (
      <div className="phone-container feed-loader">
        <Spinner animation="border" variant="light" />
      </div>
    );
  }

  if (!dict) {
    return (
      <div className="phone-container screen-grid">
        <p className="empty-text">{error ?? 'Словарь не найден'}</p>
      </div>
    );
  }

  return (
    <div className="phone-container screen-feed">
      <video
        key={dict.id}
        className="bg-video"
        src={toProxyUrl(dict.videoUrl) || DEFAULT_VIDEO}
        autoPlay
        muted
        loop
        playsInline
        onError={onVideoError}
      />

      <div className="actions-sidebar">
        <Button
          variant="link"
          className="action-btn"
          disabled={!isAuthenticated}
          onClick={handleLike}
          title={isAuthenticated ? (dict.liked ? 'Убрать лайк' : 'Лайк') : 'Лайк — после входа'}
        >
          <img src={withBase(dict.liked ? 'icons/heartfilled.svg' : 'icons/heart.svg')} alt="Лайк" className="action-icon" />
          <span>{dict.likesCount}</span>
        </Button>
        <Button variant="link" className="action-btn circle-btn" onClick={() => void handleNext()} title="Следующий">
          <img src={withBase('icons/arrowdown.svg')} alt="Следующий" className="action-icon" />
        </Button>
        <div className="sidebar-date-info">
          <span className="date-label">Даты</span>
          <span className="date-value">{formatDate(dict.startDate)}</span>
          <span className="date-separator">—</span>
          <span className="date-value">{formatDate(dict.endDate)}</span>
        </div>
      </div>

      {dict.position !== null && (
        <div className="feed-position" title="Порядковый номер карточки в ленте сессии (Redis)">
          {dict.position + 1} / {dict.feedSize}
        </div>
      )}

      <div className={`glass-card${expanded ? ' expanded' : ''}`}>
        <h2 className="feed-title">{dict.title}</h2>
        <div className="description-header">
          <p className={`card-description${expanded ? '' : ' collapsed'}`}>{dict.description}</p>
          <button
            type="button"
            className="chevron-btn"
            aria-label={expanded ? 'Свернуть описание' : 'Развернуть описание'}
            onClick={() => setExpanded((v) => !v)}
          >
            <img src={withBase('icons/chevronup.svg')} alt={expanded ? 'Меньше' : 'Больше'} className="chevron-icon" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedPage;
