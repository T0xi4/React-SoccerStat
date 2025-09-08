import React from "react";
import { Breadcrumb, Button, Badge } from "react-bootstrap";

const BreadcrumbHeader = ({
  labelRoot,
  title,
  count,
  onBack,
  showDateFilter,
  onToggleDateFilter,
}) => {
  return (
    <>
      <Breadcrumb className="mb-4">
        <Breadcrumb.Item
          onClick={onBack}
          style={{ cursor: "pointer" }}
          // className="text-primary"
        >
          {labelRoot}
        </Breadcrumb.Item>
        <Breadcrumb.Item active>{title}</Breadcrumb.Item>
      </Breadcrumb>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">
          {title}, Матчи:
          <Badge bg="light" text="dark" className="ms-2">
            {count}
          </Badge>
        </h2>
        <Button
          variant={showDateFilter ? "secondary" : "outline-primary"}
          onClick={onToggleDateFilter}
        >
          {showDateFilter ? "Скрыть фильтр" : "Фильтровать по дате"}
        </Button>
      </div>
    </>
  );
};

export default BreadcrumbHeader;
