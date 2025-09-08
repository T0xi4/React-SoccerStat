import React from "react";
import { Card } from "react-bootstrap";
import DefaultLogo from "../Assets/logo.png";

const MyCard = ({ elem, onClick }) => {
  const emblem = elem?.emblem || elem?.crest || DefaultLogo;
  return (
    <Card className="h-100 shadow-sm elem-card" onClick={onClick}>
      <Card.Body className="d-flex flex-column align-items-center">
        <div className="elem-logo-container mb-3">
          {emblem ? (
            <img
              src={emblem ||DefaultLogo}
              alt={`${elem.name} emblem`}
              style={{ height: "80px", width: "auto", objectFit: "contain" }}
              onError={(e) => {
                e.currentTarget.src =
                  "https://via.placeholder.com/80?text=No+Logo";
                e.currentTarget.style.height = "80px";
              }}
            />
          ) : (
            <div
              style={{
                width: "80px",
                height: "80px",
                backgroundColor: "#f8f9fa",
              }}
            />
          )}
        </div>
        <Card.Title className="text-center mb-2">{elem.name}</Card.Title>
        <Card.Text className="text-muted small text-center">
          {elem.area?.name || "International"}
        </Card.Text>
      </Card.Body>
    </Card>
  );
};

export default MyCard;
