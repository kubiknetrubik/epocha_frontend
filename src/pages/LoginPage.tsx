import { useState, type FC, type SubmitEvent } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { Navigate, useNavigate } from 'react-router-dom';
import axios, { isAxiosError } from 'axios';
import { ROUTES } from '../Routes';
import { useAppDispatch, useAppSelector } from '../store';
import { setUser } from '../store/userSlice';

const LoginPage: FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data } = await axios.post<{ id: number; username: string }>('/api/users/login', {
        username,
        password,
      });
      dispatch(setUser(data.username));
      navigate(ROUTES.CATALOG);
    } catch (err) {
      setError(
        isAxiosError(err) && err.response?.status === 401
          ? 'Неверный логин или пароль'
          : 'Сервер недоступен, попробуйте позже',
      );
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) return <Navigate to={ROUTES.CATALOG} replace />;

  return (
    <div className="phone-container screen-grid">
      <div className="scroll-area form-area">
        <h1 className="page-title">Вход</h1>
        <Form className="epocha-form" onSubmit={handleSubmit}>
          <Form.Group controlId="login-username">
            <Form.Label>Логин</Form.Label>
            <Form.Control
              className="search-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </Form.Group>
          <Form.Group controlId="login-password">
            <Form.Label>Пароль</Form.Label>
            <Form.Control
              className="search-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </Form.Group>
          {error && <Alert variant="danger">{error}</Alert>}
          <Button type="submit" className="btn-epocha btn-wide" disabled={loading}>
            {loading ? 'Вход…' : 'Войти'}
          </Button>
        </Form>
      </div>
    </div>
  );
};

export default LoginPage;
