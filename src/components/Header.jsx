import React from "react";
import { NavLink } from "react-router-dom";
import { Navbar, Nav, Container, Form } from "react-bootstrap";
import logo from "../Assets/logo.png";

const Header = ({ theme = "light", toggleTheme }) => {
  return (
    <Navbar
      bg={theme === "light" ? "light" : "dark"}
      variant={theme === "light" ? "light" : "dark"}
      expand="md"
      className="border-bottom"
    >
      <Container>
        <Navbar.Brand as={NavLink} to="/" className="d-flex align-items-center">
          <img src={logo} alt="MyApp Logo" width="40" height="40" className="me-2" />
          <span className="fs-3 fw-bold">Soccer stat</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" aria-label="Toggle navigation" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto fs-4 align-items-center">
            <Nav.Link
              as={NavLink}
              to="/leagues"
              className={({ isActive }) => (isActive ? "fw-bold text-primary" : "")}
            >
              Лиги
            </Nav.Link>
            <Nav.Link
              as={NavLink}
              to="/teams"
              className={({ isActive }) => (isActive ? "fw-bold text-primary" : "")}
            >
              Команды
            </Nav.Link>

            {/* Переключатель темы */}
            <Form.Check
              type="switch"
              id="theme-switch"
              className="ms-3"
              label={theme === "light" ? "☀️" : "🌙"}
              checked={theme === "dark"}
              onChange={toggleTheme}
            />
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
