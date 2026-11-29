import { useEffect, useState, type ChangeEvent, type FC, type SubmitEvent } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import { Navigate, useNavigate } from 'react-router-dom';
import { toProxyUrl } from '../api';
import { DEFAULT_IMAGE, ROUTES } from '../Routes';
import { useAppDispatch, useAppSelector } from '../store';
import {
  createArchaismDictDraft,
  fetchArchaismDictDraft,
  publishArchaismDict,
} from '../store/archaismDictsSlice';

const AddPage: FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);
  const { draft, draftLoading, saving, error } = useAppSelector((state) => state.archaismDicts);

  const [title, setTitle] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (isAuthenticated) void dispatch(fetchArchaismDictDraft());
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    setTitle(draft?.title ?? '');
    setDescription(draft?.description ?? '');
    setStartDate(draft?.startDate ?? '');
    setEndDate(draft?.endDate ?? '');
  }, [draft]);

  useEffect(() => {
    if (!image) return setPreview(null);
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;

  const pickFile = (setter: (f: File | null) => void) => (e: ChangeEvent<HTMLInputElement>) =>
    setter(e.target.files?.[0] ?? null);

  const handleNext = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!image || !video) return;
    const action = await dispatch(createArchaismDictDraft({ title, image, video }));
    if (createArchaismDictDraft.fulfilled.match(action)) {
      setImage(null);
      setVideo(null);
    }
  };

  const handlePublish = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!draft) return;
    const action = await dispatch(
      publishArchaismDict({
        id: draft.id,
        title: draft.title,
        description: description || undefined,
        startDate,
        endDate,
      }),
    );
    if (publishArchaismDict.fulfilled.match(action)) navigate(ROUTES.CATALOG);
  };

  if (draftLoading) {
    return (
      <div className="phone-container screen-grid">
        <div className="loader">
          <Spinner animation="border" />
        </div>
      </div>
    );
  }

  return (
    <div className="phone-container screen-grid">
      <div className="scroll-area form-area">
        <h1 className="page-title">{draft ? 'Публикация словаря' : 'Новый словарь'}</h1>

        {!draft ? (
          <Form key="create" className="epocha-form" onSubmit={(e) => void handleNext(e)}>
            <div className="add-preview">
              <img src={preview ?? DEFAULT_IMAGE} alt="Предпросмотр изображения" />
            </div>
            <Form.Group controlId="add-image">
              <Form.Label>Изображение</Form.Label>
              <Form.Control
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={pickFile(setImage)}
                required
              />
            </Form.Group>
            <Form.Group controlId="add-video">
              <Form.Label>Видео</Form.Label>
              <Form.Control type="file" accept="video/mp4,video/webm" onChange={pickFile(setVideo)} required />
            </Form.Group>
            <Form.Group controlId="add-title">
              <Form.Label>Название</Form.Label>
              <Form.Control
                className="search-input"
                value={title}
                maxLength={50}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </Form.Group>
            <Button type="submit" className="btn-epocha btn-wide" disabled={saving}>
              {saving ? 'Загрузка…' : 'Далее'}
            </Button>
          </Form>
        ) : (
          <Form key="publish" className="epocha-form" onSubmit={(e) => void handlePublish(e)}>
            <div className="add-preview">
              <img src={toProxyUrl(draft.imageUrl) ?? DEFAULT_IMAGE} alt={draft.title} />
            </div>
            <h2 className="draft-title">{draft.title}</h2>
            <Form.Group controlId="pub-description">
              <Form.Label>Краткое описание</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                className="search-input textarea-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Form.Group>
            <div className="date-row">
              <Form.Group controlId="pub-start">
                <Form.Label>Нижняя дата</Form.Label>
                <Form.Control
                  type="date"
                  className="search-input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </Form.Group>
              <Form.Group controlId="pub-end">
                <Form.Label>Верхняя дата</Form.Label>
                <Form.Control
                  type="date"
                  className="search-input"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </Form.Group>
            </div>
            <Button type="submit" className="btn-epocha btn-wide" disabled={saving}>
              {saving ? 'Публикация…' : 'Опубликовать'}
            </Button>
          </Form>
        )}

        {error && <Alert variant="danger">{error}</Alert>}
      </div>
    </div>
  );
};

export default AddPage;
