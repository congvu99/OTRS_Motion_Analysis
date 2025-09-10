import React, { useState } from "react";
import styled from "styled-components";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Styled components
const Container = styled.div`
    transition: box-shadow 0.2s;
`;

const StyledLabel = styled.label`
    font-weight: 600;
    margin-bottom: 0.75rem;
    display: block;
    color: #22223b;
    font-size: 1.08rem;
    letter-spacing: 0.01em;
`;

const ErrorText = styled.div`
    color: #dc3545;
    font-size: 0.97rem;
    margin-top: 0.7rem;
    font-weight: 500;
`;

const StyledDatePicker = styled(DatePicker)`
    width: 100%;
    padding: 0.65rem 1rem;
    border: 1.5px solid #e0e1e6;
    border-radius: 6px;
    font-size: 1.05rem;
    background: #f8f9fa;
    color: #22223b;
    transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;

    &:hover {
        border-color: #a3bffa;
        background: #f1f5ff;
    }

    &:focus {
        border-color: #4f8cff;
        outline: none;
        background: #eaf1ff;
        box-shadow: 0 0 0 2px rgba(79,140,255,0.13);
    }
`;

const DateTimeInput = ({
    onChange,
    min,
    max,
    label = "Chọn ngày và giờ",
}) => {
    const [date, setDate] = useState(null);
    const [touched, setTouched] = useState(false);

    const handleChange = (selectedDate) => {
        setDate(selectedDate);
        if (onChange) onChange(selectedDate);
    };

    const handleBlur = () => setTouched(true);

    return (
        <Container>
            <StyledLabel>{label}</StyledLabel>
            <StyledDatePicker
                selected={date}
                onChange={handleChange}
                onBlur={handleBlur}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={15}
                dateFormat="yyyy-MM-dd HH:mm"
                minDate={min ? new Date(min) : undefined}
                maxDate={max ? new Date(max) : undefined}
                placeholderText="Chọn ngày và giờ"
            />
            {!date && touched && (
                <ErrorText>
                    Vui lòng chọn ngày giờ hợp lệ.
                </ErrorText>
            )}
        </Container>
    );
};

export default DateTimeInput;
