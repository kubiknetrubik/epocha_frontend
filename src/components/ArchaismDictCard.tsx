import type { FC, MouseEvent, SyntheticEvent } from 'react';
import { Button, Card } from 'react-bootstrap';
import { toProxyUrl } from '../api';
import { DEFAULT_IMAGE, formatDate, withBase } from '../Routes';
import type { ArchaismDictListItem } from '../modules/types';

interface Props {
  dict: ArchaismDictListItem;
  onClick: (id: number) => void;
  onDelete?: (id: number) => void;
}

const onImageError = (e: SyntheticEvent<HTMLImageElement>) => {
  if (!e.currentTarget.src.endsWith(DEFAULT_IMAGE)) e.currentTarget.src = DEFAULT_IMAGE;
};

export const ArchaismDictCard: FC<Props> = ({ dict, onClick, onDelete }) => {
  const handleDelete = (e: MouseEvent) => {
    e.stopPropagation();
    onDelete?.(dict.id);
  };

  return (
    <Card className="grid-card" role="button" onClick={() => onClick(dict.id)}>
      <div className="grid-card-img-wrapper">
        <Card.Img
          className="grid-card-img"
          src={toProxyUrl(dict.imageUrl) || DEFAULT_IMAGE}
          alt={dict.title}
          onError={onImageError}
        />
        {onDelete && (
          <Button size="sm" className="btn-delete" onClick={handleDelete}>
            Удалить
          </Button>
        )}
      </div>
      <Card.Body className="grid-card-content">
        <Card.Title as="h3" className="grid-card-title">
          {dict.title}
        </Card.Title>
        <div className="grid-card-likes">
          <img src={withBase('icons/heart.svg')} alt="Лайки" className="heart-grid" />
          <span className="likes-counter">{dict.likesCount}</span>
        </div>
        <div className="grid-card-limit">Нижняя дата: {formatDate(dict.startDate)}</div>
      </Card.Body>
    </Card>
  );
};
