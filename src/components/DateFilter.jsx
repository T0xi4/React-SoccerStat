import React from "react";
import { Button } from "react-bootstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const DateFilter = ({ range, setRange }) => {
  const { startDate, endDate } = range;
  return (
    <div className="mb-4 p-3 bg-light rounded date-filter">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Фильтр по дате</h5>
        <Button
          variant="outline-secondary"
          size="sm"
          onClick={() => setRange({ startDate: null, endDate: null })}
          disabled={!startDate && !endDate}
        >
          Сбросить
        </Button>
      </div>
      <div className="row g-3">
        <div className="col-md-6 d-flex align-items-center">
          <label className="form-label me-2">С </label>
          <DatePicker
            selected={startDate}
            onChange={(date) => setRange((r) => ({ ...r, startDate: date }))}
            selectsStart
            startDate={startDate}
            endDate={endDate}
            // className="form-control"
            dateFormat="MMMM d, yyyy"
            isClearable
            placeholderText="Выберите начальную дату"
            maxDate={endDate || null}
            wrapperClassName="flex-grow-1"
            className="form-control w-100"
            // style={{ minWidth: 260 }} 
          />
        </div>
        <div className="col-md-6 d-flex align-items-center">
          <label className="form-label me-2">По </label>
          <DatePicker
            selected={endDate}
            onChange={(date) => setRange((r) => ({ ...r, endDate: date }))}
            selectsEnd
            startDate={startDate}
            endDate={endDate}
            minDate={startDate}
            // className="form-control"
            dateFormat="MMMM d, yyyy"
            isClearable
            placeholderText="Выберите конечную дату"
            wrapperClassName="flex-grow-1"
            className="form-control w-100"
            // style={{ minWidth: 260 }} 
          />
        </div>
      </div>
    </div>
  );
};

export default DateFilter;
