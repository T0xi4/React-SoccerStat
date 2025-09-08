import React, { useState, useEffect, useMemo } from "react";
import {
  Container,
  Row,
  Col,
  Spinner,
  Alert,
  FormControl,
  Button,
} from "react-bootstrap";
import axios from "axios";
import DateFilter from "./DateFilter";
import MatchesTable from "./MatchesTable";
import BreadcrumbHeader from "./BreadcrumbHeader";
import PaginationBar from "./PaginationBar";
import CompetitionCard from "./MyCard";

const apiV4 = axios.create({
  baseURL: '/api/v4',
  headers: { 'X-Auth-Token': process.env.REACT_APP_FOOTBALL_API_KEY },
});
const apiV2 = axios.create({
  baseURL: '/api/v2',
  headers: { 'X-Auth-Token': process.env.REACT_APP_FOOTBALL_API_KEY },
});

const FootballCompetitions = () => {

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [competitions, setCompetitions] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [matchesCurrentPage, setMatchesCurrentPage] = useState(1);
  const itemsPerPage = 9;
  const matchesPerPage = 10;

  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [matches, setMatches] = useState([]);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesError, setMatchesError] = useState(null);

  const [dateRange, setDateRange] = useState({
    startDate: null,
    endDate: null,
  });
  const [showDateFilter, setShowDateFilter] = useState(false);

  const [searchCompetitionsQuery, setSearchCompetitionsQuery] = useState("");
  const [searchMatchesQuery, setSearchMatchesQuery] = useState("");

  const API_KEY = process.env.REACT_APP_FOOTBALL_API_KEY;

  const translateStatus = (status) => {
    const statusTranslations = {
      SCHEDULED: "Запланирован",
      LIVE: "В прямом эфире",
      FINISHED: "Завершён",
      POSTPONED: "Отложен",
      SUSPENDED: "Приостановлен",
      CANCELED: "Отменён",
      PAUSED: "Пауза",
      IN_PLAY: "В игре",
      AWARDED: "Присуждён",
      TIMED: "Запланирован",
    };
    return statusTranslations[status] || status;
  };

  useEffect(() => {
    const fetchCompetitions = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await apiV4.get('/competitions');
        setCompetitions(data.competitions || []);
      } catch (err) {
        console.error("Error fetching competitions:", err);
        setError(err.response?.data?.message || "Failed to load competitions");
      } finally {
        setLoading(false);
      }
    };
    fetchCompetitions();
  }, [API_KEY]);

  const fetchMatches = async (competitionId) => {
    try {
      setMatchesLoading(true);
      setMatchesError(null);
      
      const { data } = await apiV4.get(`/competitions/${competitionId}/matches`);
      setMatches(data.matches || []);

      setMatchesCurrentPage(1);
      setDateRange({ startDate: null, endDate: null });
      setShowDateFilter(false);
      setSearchMatchesQuery("");
    } catch (err) {
      console.error("Error fetching matches:", err);
      setMatchesError(err.response?.data?.message || "Failed to load matches");
    } finally {
      setMatchesLoading(false);
    }
  };

  const handleCompetitionClick = (competition) => {
    setSelectedCompetition(competition);
    fetchMatches(competition.id);
  };
  const handleBackToCompetitions = () => {
    setSelectedCompetition(null);
    setMatches([]);
    setMatchesError(null);
    setSearchMatchesQuery("");
  };

  const filterMatchesByDate = (list) => {
    if (!dateRange.startDate && !dateRange.endDate) return list;
    return list.filter((match) => {
      const matchDate = new Date(match.utcDate).getTime();
      const startDate = dateRange.startDate
        ? new Date(dateRange.startDate).setHours(0, 0, 0, 0)
        : null;
      const endDate = dateRange.endDate
        ? new Date(dateRange.endDate).setHours(23, 59, 59, 999)
        : null;
      const okS = !startDate || matchDate >= startDate;
      const okE = !endDate || matchDate <= endDate;
      return okS && okE;
    });
  };

  const filterCompetitions = (list) => {
    if (!searchCompetitionsQuery.trim()) return list;
    const q = searchCompetitionsQuery.trim().toLowerCase();
    return list.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.area?.name?.toLowerCase().includes(q)
    );
  };

  const filterMatchesBySearch = (list) => {
    if (!searchMatchesQuery.trim()) return list;
    const q = searchMatchesQuery.trim().toLowerCase();
    return list.filter((m) => {
      const translated = translateStatus(m.status).toLowerCase();
      return (
        m.homeTeam?.name?.toLowerCase().includes(q) ||
        m.awayTeam?.name?.toLowerCase().includes(q) ||
        m.status?.toLowerCase().includes(q) ||
        translated.includes(q)
      );
    });
  };

  const filteredCompetitions = useMemo(
    () => filterCompetitions(competitions),
    [competitions, searchCompetitionsQuery]
  );
  const totalPages = Math.ceil(filteredCompetitions.length / itemsPerPage) || 1;
  const currentItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredCompetitions.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredCompetitions, currentPage]);

  const filteredMatchesByDate = useMemo(
    () => filterMatchesByDate(matches),
    [matches, dateRange.startDate, dateRange.endDate]
  );
  const filteredMatches = useMemo(
    () => filterMatchesBySearch(filteredMatchesByDate),
    [filteredMatchesByDate, searchMatchesQuery]
  );
  const matchesTotalPages =
    Math.ceil(filteredMatches.length / matchesPerPage) || 1;
  const currentMatches = useMemo(() => {
    const startIndex = (matchesCurrentPage - 1) * matchesPerPage;
    return filteredMatches.slice(startIndex, startIndex + matchesPerPage);
  }, [filteredMatches, matchesCurrentPage]);


  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" />
        <p className="mt-2">Загрузка лиг...</p>
      </Container>
    );
  }
  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">
          <Alert.Heading>Ошибка загрузки лиг</Alert.Heading>
          <p>{error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Повторить
          </Button>
        </Alert>
      </Container>
    );
  }
  if (selectedCompetition) {
    return (
      <Container className="py-4">
        <BreadcrumbHeader
          labelRoot="Лиги"
          title={selectedCompetition.name}
          count={filteredMatches.length}
          onBack={handleBackToCompetitions}
          showDateFilter={showDateFilter}
          onToggleDateFilter={() => setShowDateFilter((s) => !s)}
        />

        <FormControl
          type="search"
          placeholder="Поиск матчей по команде или статусу..."
          value={searchMatchesQuery}
          onChange={(e) => {
            setSearchMatchesQuery(e.target.value);
            setMatchesCurrentPage(1);
          }}
          aria-label="Поиск матчей"
          className="mb-3"
        />

        {showDateFilter && (
          <DateFilter range={dateRange} setRange={setDateRange} />
        )}

        <MatchesTable
          matches={currentMatches}
          loading={matchesLoading}
          error={matchesError}
          onRetry={() => fetchMatches(selectedCompetition.id)}
          translateStatus={translateStatus}
        />

        {filteredMatches.length > matchesPerPage && (
          <PaginationBar
            currentPage={matchesCurrentPage}
            totalPages={matchesTotalPages}
            onChange={setMatchesCurrentPage}
          />
        )}
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <FormControl
        type="search"
        placeholder="Поиск соревнований по названию или стране..."
        value={searchCompetitionsQuery}
        onChange={(e) => {
          setSearchCompetitionsQuery(e.target.value);
          setCurrentPage(1);
        }}
        aria-label="Search competitions"
        className="mb-3"
      />

      <Row className="g-4">
        {currentItems.length > 0 ? (
          currentItems.map((competition) => (
            <Col key={competition.id} xs={12} sm={6} md={4} lg={4}>
              <CompetitionCard
                elem={competition}
                onClick={() => handleCompetitionClick(competition)}
              />
            </Col>
          ))
        ) : (
          <Col className="text-center py-5">
            <h4>Не найдено ни одной лиги, соответствующего вашему поиску</h4>
            <Button
              variant="outline-primary"
              onClick={() => setSearchCompetitionsQuery("")}
            >
              Очистить поиск
            </Button>
          </Col>
        )}
      </Row>

      {filteredCompetitions.length > itemsPerPage && (
        <div className="d-flex justify-content-center mt-4">
          <PaginationBar
            currentPage={currentPage}
            totalPages={totalPages}
            onChange={setCurrentPage}
          />
        </div>
      )}
    </Container>
  );
};

export default FootballCompetitions;
