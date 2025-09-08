import React from "react";
import { Table, Spinner, Alert, Button, Badge } from "react-bootstrap";

const MatchesTable = ({
  matches,
  loading,
  error,
  onRetry,
  translateStatus,
}) => {
  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
        <p className="mt-3">Загрузка матчей...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Ошибка загрузки матчей</Alert.Heading>
        <p>{error}</p>
        <Button variant="primary" onClick={onRetry}>
          Повторить
        </Button>
      </Alert>
    );
  }

  if (!matches?.length) {
    return (
      <div className="text-center py-4">
        Нет доступных матчей для этого соревнования
      </div>
    );
  }

  const renderMatchRow = (match) => {
    const matchDate = new Date(match.utcDate);
    const isLive = match.status === "LIVE";
    const isFinished = match.status === "FINISHED";

    return (
      <tr key={match.id} className={isLive ? "table-warning" : ""}>
        <td>
          {matchDate.toLocaleDateString()}{" "}
          {matchDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </td>
        <td>
          <div className="d-flex align-items-center">
            <span className="flex-grow-1 text-end">
              {match.homeTeam?.name || "Unknown"}
            </span>
            <span className="mx-3">vs</span>
            <span className="flex-grow-1">
              {match.awayTeam?.name || "Unknown"}
            </span>
          </div>
        </td>
        <td className="fw-bold">
          {isFinished ? (
            `${match.score?.fullTime?.home ?? "-"} : ${
              match.score?.fullTime?.away ?? "-"
            }`
          ) : isLive ? (
            <span className="text-danger">
              LIVE: {match.score?.fullTime?.home ?? "-"} :{" "}
              {match.score?.fullTime?.away ?? "-"}
            </span>
          ) : (
            "-- : --"
          )}
        </td>
        <td>
          <Badge bg={isFinished ? "success" : isLive ? "danger" : "secondary"}>
            {translateStatus(match.status)}
          </Badge>
        </td>
      </tr>
    );
  };

  return (
    <div className="table-responsive mb-3">
      <Table striped bordered hover>
        <thead className="table-dark">
          <tr>
            <th style={{ width: "20%" }} className="text-center">
              Дата и время
            </th>
            <th style={{ width: "40%" }} className="text-center">
              Матч
            </th>
            <th style={{ width: "15%" }} className="text-center">
              Счёт
            </th>
            <th style={{ width: "15%" }} className="text-center">
              Статус
            </th>
          </tr>
        </thead>
        <tbody>{matches.map(renderMatchRow)}</tbody>
      </Table>
    </div>
  );
};

export default MatchesTable;
