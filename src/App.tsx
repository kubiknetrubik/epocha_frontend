import { useEffect, type FC } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import AddPage from './pages/AddPage';
import CatalogPage from './pages/CatalogPage';
import FeedPage from './pages/FeedPage';
import LoginPage from './pages/LoginPage';
import { ROUTES } from './Routes';
import { useAppDispatch } from './store';
import { initFeed } from './store/archaismDictsSlice';

const App: FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(initFeed());
  }, [dispatch]);

  return (
  <Routes>
    <Route element={<AppLayout />}>
      <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.FEED} replace />} />
      <Route path={ROUTES.FEED} element={<FeedPage />} />
      <Route path={`${ROUTES.FEED}/:id`} element={<FeedPage />} />
      <Route path={ROUTES.CATALOG} element={<CatalogPage />} />
      <Route path={ROUTES.ADD} element={<AddPage />} />
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route path="*" element={<Navigate to={ROUTES.FEED} replace />} />
    </Route>
  </Routes>
  );
};

export default App;
