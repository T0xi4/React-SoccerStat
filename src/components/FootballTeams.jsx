import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner, Alert, Form, Button } from 'react-bootstrap';
import axios from 'axios';
import DefaultLogo from '../Assets/logo.png';
import TeamCard from './MyCard';
import MatchesTable from './MatchesTable';
import DateFilter from './DateFilter';
import BreadcrumbHeader from './BreadcrumbHeader';
import PaginationBar from './PaginationBar';
import 'react-datepicker/dist/react-datepicker.css';
import 'bootstrap/dist/css/bootstrap.min.css';


const apiV4 = axios.create({
  baseURL: '/api/v4',
  headers: { 'X-Auth-Token': process.env.REACT_APP_FOOTBALL_API_KEY },
});
const apiV2 = axios.create({
  baseURL: '/api/v2',
  headers: { 'X-Auth-Token': process.env.REACT_APP_FOOTBALL_API_KEY },
});

const FootballTeams = () => {
  const [teams, setTeams] = useState([]);
  const [teamsLoading, setTeamsLoading] = useState(true);
  const [teamsError, setTeamsError] = useState(null);

  const [matches, setMatches] = useState([]);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesError, setMatchesError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [matchesCurrentPage, setMatchesCurrentPage] = useState(1);
  const itemsPerPage = 12;
  const matchesPerPage = 7;

  const [selectedTeam, setSelectedTeam] = useState(null);

  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [showDateFilter, setShowDateFilter] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchMatchesQuery, setSearchMatchesQuery] = useState('');

  const translateStatus = (status) => {
    const map = {
      SCHEDULED: 'Запланирован',
      LIVE: 'В прямом эфире',
      FINISHED: 'Завершён',
      POSTPONED: 'Отложен',
      SUSPENDED: 'Приостановлен',
      CANCELED: 'Отменён',
      PAUSED: 'Пауза',
      IN_PLAY: 'В игре',
      AWARDED: 'Присуждён',
      TIMED: 'Запланирован',
    };
    return map[status] || status;
  };

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const { data } = await apiV4.get('/teams');
        setTeams(data.teams || []);
      } catch (err) {
        console.error('Ошибка при загрузке команд:', err);
        setTeamsError(err.response?.data?.message || 'Не удалось загрузить команды');
      } finally {
        setTeamsLoading(false);
      }
    };
    fetchTeams();
  }, []);

  const fetchTeamMatches = async (teamId) => {
    try {
      setMatchesLoading(true);
      setMatchesError(null);
      setDateRange({ startDate: null, endDate: null });
      setShowDateFilter(false);
      setSearchMatchesQuery('');
      setMatchesCurrentPage(1);

      const { data } = await apiV4.get(`/teams/${teamId}/matches`);
      setMatches(data.matches || []);
    } catch (err) {
      console.error('Ошибка при загрузке матчей:', err);
      setMatchesError(err.response?.data?.message || 'Не удалось загрузить матчи');
    } finally {
      setMatchesLoading(false);
    }
  };

  const handleTeamClick = (team) => {
    setSelectedTeam(team);
    fetchTeamMatches(team.id);
  };
  const handleBackToTeams = () => {
    setSelectedTeam(null);
    setMatches([]);
    setMatchesError(null);
    setDateRange({ startDate: null, endDate: null });
    setShowDateFilter(false);
    setSearchMatchesQuery('');
    setMatchesCurrentPage(1);
  };

  const filterMatchesByDate = (list) => {
    if (!dateRange.startDate && !dateRange.endDate) return list;
    return list.filter((m) => {
      const d = new Date(m.utcDate);
      const sOk = !dateRange.startDate || d >= new Date(dateRange.startDate);
      const e = dateRange.endDate ? new Date(dateRange.endDate) : null;
      if (e) e.setHours(23, 59, 59, 999);
      const eOk = !dateRange.endDate || d <= e;
      return sOk && eOk;
    });
  };
  const filterMatchesBySearch = (list) => {
    if (!searchMatchesQuery.trim()) return list;
    const q = searchMatchesQuery.trim().toLowerCase();
    return list.filter((m) => {
      const home = m.homeTeam?.name?.toLowerCase() || '';
      const away = m.awayTeam?.name?.toLowerCase() || '';
      const st = m.status?.toLowerCase() || '';
      const tr = translateStatus(m.status).toLowerCase();
      return home.includes(q) || away.includes(q) || st.includes(q) || tr.includes(q);
    });
  };

  const filteredTeams = teams.filter((t) => t.name.toLowerCase().includes(searchQuery.trim().toLowerCase()));
  const totalPages = Math.ceil(filteredTeams.length / itemsPerPage) || 1;
  const paginatedTeams = filteredTeams.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const renderTeamCard = (team) => (
    <Col key={team.id} xs={12} sm={6} md={4} lg={2} className="mb-4">
      <TeamCard elem={team} onClick={() => handleTeamClick(team)}/>
    </Col>
  );

  if (teamsLoading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status"><span className="visually-hidden">Загрузка...</span></Spinner>
        <p className="mt-3">Загрузка команд...</p>
      </Container>
    );
  }
  if (teamsError) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Ошибка загрузки команд</Alert.Heading>
          <p>{teamsError}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>Попробовать снова</Button>
        </Alert>
      </Container>
    );
  }

  if (selectedTeam) {
    const filteredByDate = filterMatchesByDate(matches);
    const filteredMatches = filterMatchesBySearch(filteredByDate);
    const matchesTotalPages = Math.ceil(filteredMatches.length / matchesPerPage) || 1;
    const paginatedMatches = filteredMatches.slice((matchesCurrentPage - 1) * matchesPerPage, matchesCurrentPage * matchesPerPage);

    return (
      <Container className="py-4">
        <BreadcrumbHeader
          labelRoot="Команды"
          title={selectedTeam.name}
          count={filteredMatches.length}
          onBack={handleBackToTeams}
          showDateFilter={showDateFilter}
          onToggleDateFilter={() => setShowDateFilter((s) => !s)}
        />

        <Form.Control
          type="search"
          placeholder="Поиск матчей по командам или статусу..."
          value={searchMatchesQuery}
          onChange={(e) => { setSearchMatchesQuery(e.target.value); setMatchesCurrentPage(1); }}
          className="mb-3"
        />

        {showDateFilter && (
          <DateFilter range={dateRange} setRange={setDateRange} />
        )}

        <MatchesTable
          matches={paginatedMatches}
          loading={matchesLoading}
          error={matchesError}
          onRetry={() => fetchTeamMatches(selectedTeam.id)}
          translateStatus={translateStatus}
          selectedTeamId={selectedTeam.id}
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
      <Form.Control
        type="search"
        placeholder="Поиск команд..."
        value={searchQuery}
        onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
        className="mb-3"
      />

      <Row className="g-4">
        {paginatedTeams.length > 0 ? (
          paginatedTeams.map(renderTeamCard)
        ) : (
          <Col>
            <Alert variant="info" className="text-center">
              Не найдено команд, соответствующих запросу "{searchQuery.trim()}"
            </Alert>
          </Col>
        )}
      </Row>

      {filteredTeams.length > itemsPerPage && (
        <div className="d-flex justify-content-center mt-4">
          <PaginationBar currentPage={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
        </div>
      )}
    </Container>
  );
};

export default FootballTeams;