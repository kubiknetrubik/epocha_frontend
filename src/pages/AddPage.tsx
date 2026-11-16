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
    if (draft) setTitle(draft.title);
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

  const handleCreate = async (e: SubmitEvent<HTMLFormElement>) => {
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
    if (image || video) {
      const updated = await dispatch(
        createArchaismDictDraft({ title, image: image ?? undefined, video: video ?? undefined }),
      );
      if (!createArchaismDictDraft.fulfilled.match(updated)) return;
    }
    const action = await dispatch(
      publishArchaismDict({
        id: draft.id,
        title,
        description: description || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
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
          <Form key="create" className="epocha-form" onSubmit={handleCreate}>
            <div className="add-preview">
              <img src={preview ?? DEFAULT_IMAGE} alt="Предпросмотр изображения" />
            </div>
            <Form.Group controlId="add-image">
              <Form.Label>Изображение</Form.Label>
              <Form.Control type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pickFile(setImage)} required />
            </Form.Group>
            <Form.Group controlId="add-video">
              <Form.Label>Видео</Form.Label>
              <Form.Control type="file" accept="video/mp4,video/webm" onChange={pickFile(setVideo)} required />
            </Form.Group>
            <Form.Group controlId="add-title">
              <Form.Label>Название</Form.Label>
              <Form.Control className="search-input" value={title} maxLength={50} onChange={(e) => setTitle(e.target.value)} required />
            </Form.Group>
            {error && <Alert variant="danger">{error}</Alert>}
            <Button type="submit" className="btn-epocha btn-wide" disabled={saving}>
              {saving ? 'Загрузка…' : 'Далее'}
            </Button>
          </Form>
        ) : (
          <Form key="publish" className="epocha-form" onSubmit={handlePublish}>
            <div className="add-preview">
              <img src={preview ?? toProxyUrl(draft.imageUrl) ?? DEFAULT_IMAGE} alt={draft.title} />
            </div>
            <Form.Group controlId="pub-image">
              <Form.Label>Заменить изображение</Form.Label>
              <Form.Control type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pickFile(setImage)} />
              <Form.Text className="field-hint">Необязательно: без выбора останется текущее</Form.Text>
            </Form.Group>
            <Form.Group controlId="pub-video">
              <Form.Label>Заменить видео</Form.Label>
              <Form.Control type="file" accept="video/mp4,video/webm" onChange={pickFile(setVideo)} />
              <Form.Text className="field-hint">Необязательно: без выбора останется текущее</Form.Text>
            </Form.Group>
            <Form.Group controlId="pub-title">
              <Form.Label>Название</Form.Label>
              <Form.Control className="search-input" value={title} maxLength={50} onChange={(e) => setTitle(e.target.value)} required />
            </Form.Group>
            <Form.Group controlId="pub-description">
              <Form.Label>Краткое описание</Form.Label>
              <Form.Control as="textarea" rows={3} className="search-input textarea-input" value={description} onChange={(e) => setDescription(e.target.value)} />
            </Form.Group>
            <div className="date-row">
              <Form.Group controlId="pub-start">
                <Form.Label>Нижняя дата</Form.Label>
                <Form.Control type="date" className="search-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              </Form.Group>
              <Form.Group controlId="pub-end">
                <Form.Label>Верхняя дата</Form.Label>
                <Form.Control type="date" className="search-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              </Form.Group>
            </div>
            {error && <Alert variant="danger">{error}</Alert>}
            <Button type="submit" className="btn-epocha btn-wide" disabled={saving}>
              {saving ? 'Публикация…' : 'Опубликовать'}
            </Button>
          </Form>
        )}
      </div>
    </div>
  );
};

export default AddPage;
