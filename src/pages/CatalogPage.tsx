import { useEffect, useState, type FC } from 'react';
import { Alert, Col, Row, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { ArchaismDictCard } from '../components/ArchaismDictCard';
import { StartDateFilter } from '../components/StartDateFilter';
import { ROUTES } from '../Routes';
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

        {isMock && <Alert variant="warning" className="mock-alert">Сервер недоступен — показаны демо-данные</Alert>}
        {error && <Alert variant="danger" className="mock-alert">{error}</Alert>}

        {listLoading ? (
          <div className="loader">
            <Spinner animation="border" />
          </div>
        ) : list.length === 0 ? (
          <p className="empty-text">Словари не найдены</p>
        ) : (
          <Row xs={2} className="g-2 grid-container">
            {list.map((dict) => (
              <Col key={dict.id}>
                <ArchaismDictCard
                  dict={dict}
                  onClick={handleCardClick}
                  onDelete={isAuthenticated && dict.isMine === 1 ? handleDelete : undefined}
                />
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  );
};

export default CatalogPage;
