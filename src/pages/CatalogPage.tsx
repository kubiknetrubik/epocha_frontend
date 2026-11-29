import { useEffect, useState, type FC } from 'react';
import { Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { ArchaismDictCard } from '../components/ArchaismDictCard';
import { StartDateFilter } from '../components/StartDateFilter';
import { IS_PAGES, ROUTES } from '../Routes';
import { useAppDispatch, useAppSelector } from '../store';
import { deleteArchaismDict, fetchArchaismDicts, setStartDate } from '../store/archaismDictsSlice';

const CatalogPage: FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { startDate, list, listLoading, isMock, error } = useAppSelector((state) => state.archaismDicts);
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated);
  const [inputValue, setInputValue] = useState(startDate);

  useEffect(() => {
    void dispatch(fetchArchaismDicts());
  }, [dispatch, isAuthenticated]);

  useEffect(() => setInputValue(startDate), [startDate]);

  const handleSearch = () => {
    dispatch(setStartDate(inputValue));
    void dispatch(fetchArchaismDicts());
  };

  const handleCardClick = (id: number) => navigate(`${ROUTES.FEED}/${id}`);
  const handleDelete = (id: number) => void dispatch(deleteArchaismDict(id));

  return (
    <div className="phone-container screen-grid">
      <div className="scroll-area">
        <StartDateFilter value={inputValue} setValue={setInputValue} onSubmit={handleSearch} loading={listLoading} />

        {isMock && !IS_PAGES && (
          <Alert variant="warning" className="mock-alert">Сервер недоступен — показаны демо-данные</Alert>
        )}
        {error && <Alert variant="danger" className="mock-alert">{error}</Alert>}

        {listLoading ? (
          <div className="loader">
            <Spinner animation="border" />
          </div>
        ) : list.length === 0 ? (
          <p className="empty-text">Словари не найдены</p>
        ) : (
          <div className="grid-container">
            {list.map((dict) => (
              <div className="grid-item" key={dict.id}>
                <ArchaismDictCard
                  dict={dict}
                  onClick={handleCardClick}
                  onDelete={isAuthenticated && dict.isMine === 1 ? handleDelete : undefined}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CatalogPage;
