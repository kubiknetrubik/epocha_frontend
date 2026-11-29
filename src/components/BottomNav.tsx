import type { FC } from 'react';
import { Nav } from 'react-bootstrap';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ROUTES, withBase } from '../Routes';
import { useAppDispatch, useAppSelector } from '../store';
import { resetFilter } from '../store/archaismDictsSlice';
import { resetUser } from '../store/userSlice';

interface TabItem {
  to: string;
  icon: string;
  label: string;
  disabled: boolean;
}

export const BottomNav: FC = () => {
  const { isAuthenticated, username } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const tabs: TabItem[] = [
    { to: ROUTES.FEED, icon: withBase('icons/homesmall.svg'), label: 'Лента', disabled: false },
    { to: ROUTES.ADD, icon: withBase('icons/addsmall.svg'), label: 'Добавление', disabled: !isAuthenticated },
    { to: ROUTES.CATALOG, icon: withBase('icons/gridsmall.svg'), label: 'Плитка', disabled: false },
  ];

  const handleLogout = async () => {
    try {
      await axios.post('/api/users/logout');
    } finally {
      dispatch(resetUser());
      dispatch(resetFilter());
      navigate(ROUTES.FEED);
    }
  };

  return (
    <Nav as="nav" className="tabbar" aria-label="Нижняя панель навигации">
      {tabs.map((tab) => (
        <Nav.Item key={tab.to} className="tabbar-item">
          {tab.disabled ? (
            <Nav.Link disabled className="nav-item nav-item--disabled" title={`${tab.label} — после входа`}>
              <img src={tab.icon} alt={tab.label} className="nav-icon" />
            </Nav.Link>
          ) : (
            <Nav.Link as={NavLink} to={tab.to} className="nav-item" title={tab.label}>
              <img src={tab.icon} alt={tab.label} className="nav-icon" />
            </Nav.Link>
          )}
        </Nav.Item>
      ))}
      <Nav.Item className="tabbar-item">
        {isAuthenticated ? (
          <Nav.Link as="button" className="nav-item nav-btn" title={`Выход (${username})`} onClick={handleLogout}>
            <img src={withBase('icons/logoutsmall.svg')} alt="Выход" className="nav-icon" />
          </Nav.Link>
        ) : (
          <Nav.Link as={NavLink} to={ROUTES.LOGIN} className="nav-item" title="Вход">
            <img src={withBase('icons/loginsmall.svg')} alt="Вход" className="nav-icon" />
          </Nav.Link>
        )}
      </Nav.Item>
    </Nav>
  );
};
