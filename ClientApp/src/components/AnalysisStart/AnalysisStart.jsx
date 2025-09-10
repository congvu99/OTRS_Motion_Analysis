import {
  DeleteOutlined,
  PlayCircleOutlined,
  StopOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { Button, Card, Table, Typography } from "antd";
import React from "react";
import VideoJsPlayer from "react-video-js-player";
import styled from "styled-components";
import { AntdDatePicker } from "./AntdDatePicker";
import { AntdInput } from "./AntdInput";
import { AntdSelect } from "./AntdSelect";
import { TestFormControls } from "./TestFormControls";
import { TestAlertBox } from "./TestAlertBox";
import { TestAntdInput } from "./TestAntdInput";
import { VideoThumbnailCapture } from "../VideoThumbnailCapture";

const { Text } = Typography;

const StyledContainer = styled.div`
  background-color: #e1e5ef;
  min-height: 100vh;
  padding: 20px;
  font-family: Roboto, sans-serif;
`;

const AnalysisContainer = styled.div`
  margin: 0 auto;
`;

const StyledHeader = styled.div`
  background-color: white;
  border-radius: 8px 8px 0 0;
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
`;

const StyledMain = styled.div`
  background-color: white;
  border-radius: 0 0 8px 8px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
`;

const StyledTitleRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`;

const StyledActionButtons = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const StyledVideoTableRow = styled.div`
  display: flex;
  flex-direction: row;
  gap: 24px;
  margin-bottom: 24px;
  flex-wrap: wrap;
  align-items: flex-start;
`;

const StyledSpeedControls = styled.div`
  width: 120px;
  min-width: 100px;
`;

const StyledBottomActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
`;

const dataSource = [
  {
    key: "1",
    no: "1",
    motionElement: "Get production",
    remark: "",
    standard: "10",
    start: "0",
    element: "0",
    motion: "0",
    invalid: "0",
  },
  {
    key: "2",
    no: "2",
    motionElement: "Weld and check",
    remark: "",
    standard: "10",
    start: "0",
    element: "0",
    motion: "0",
    invalid: "0",
  },
  {
    key: "3",
    no: "3",
    motionElement: "Prepare position",
    remark: "",
    standard: "20",
    start: "0",
    element: "0",
    motion: "0",
    invalid: "0",
  },
  {
    key: "4",
    no: "4",
    motionElement: "Move to next stage",
    remark: "",
    standard: "22",
    start: "0",
    element: "0",
    motion: "0",
    invalid: "0",
  },
  {
    key: "5",
    no: "5",
    motionElement: "No action",
    remark: "",
    standard: "15",
    start: "0",
    element: "0",
    motion: "0",
    invalid: "0",
  },
];

const columns = [
  {
    title: "No",
    dataIndex: "no",
    key: "no",
    width: 50,
    align: "center",
  },
  {
    title: "Motion Element",
    dataIndex: "motionElement",
    key: "motionElement",
    width: 200,
  },
  {
    title: "Remark",
    dataIndex: "remark",
    key: "remark",
    width: 100,
  },
  {
    title: "Standard",
    dataIndex: "standard",
    key: "standard",
    width: 80,
    align: "center",
  },
  {
    title: "Start",
    dataIndex: "start",
    key: "start",
    width: 60,
    align: "center",
  },
  {
    title: "Element",
    dataIndex: "element",
    key: "element",
    width: 80,
    align: "center",
  },
  {
    title: "Motion",
    dataIndex: "motion",
    key: "motion",
    width: 70,
    align: "center",
  },
  {
    title: "Invalid",
    dataIndex: "invalid",
    key: "invalid",
    width: 70,
    align: "center",
  },
  {
    title: "Action",
    dataIndex: "action",
    key: "action",
    width: 100,
    align: "center",
    render: () => (
      <div style={{ display: "flex", gap: "4px", justifyContent: "center" }}>
        <Button 
          size="small" 
          icon={<PlayCircleOutlined />} 
          style={{ 
            backgroundColor: "#52c41a", 
            borderColor: "#52c41a", 
            color: "white" 
          }} 
        />
        <Button 
          size="small" 
          icon={<StopOutlined />} 
          style={{ 
            backgroundColor: "#ff4d4f", 
            borderColor: "#ff4d4f", 
            color: "white" 
          }} 
        />
      </div>
    ),
  },
];

export const AnalysisStart = () => {
  // State cho card test
  const [inputValue, setInputValue] = React.useState("");
  const [selectValue, setSelectValue] = React.useState();
  const [dateValue, setDateValue] = React.useState();
  const [jsonData, setJsonData] = React.useState(null);
  const [speed, setSpeed] = React.useState(1);
  const videoRef = React.useRef();

  const selectOptions = [
    { label: "Option 1", value: "1" },
    { label: "Option 2", value: "2" },
    { label: "Option 3", value: "3" },
  ];

  const handleSend = () => {
    setJsonData({
      input: inputValue,
      select: selectValue,
      date: dateValue,
    });
  };

  const handleSpeedChange = (speedValue) => {
    setSpeed(speedValue);
    if (videoRef.current && videoRef.current.player) {
      videoRef.current.player.playbackRate(speedValue);
    }
  };

  return (
    <StyledContainer>
      <AnalysisContainer>
        <TestAlertBox />
        <TestFormControls />
        <TestAntdInput/>
        <StyledHeader>
          <Text strong style={{ fontSize: "18px", color: "#031b4e", fontWeight: 600 }}>
            Video Analysis
          </Text>
        </StyledHeader>
        <StyledMain>
          <StyledTitleRow>
            <Text strong style={{ fontSize: "16px", color: "#031b4e", fontWeight: 500 }}>
              Put the product on the rack_ Item Code: 11111 _ Process name: put sth
            </Text>
            <StyledActionButtons>
              <Button type="primary" icon={<UploadOutlined />} style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}>
                Import Element
              </Button>
              <Button danger icon={<DeleteOutlined />} style={{ marginLeft: "8px" }}>
                Remove all invalids
              </Button>
              <Button danger icon={<DeleteOutlined />}>Remove all elements</Button>
            </StyledActionButtons>
          </StyledTitleRow>
          <StyledVideoTableRow className="analysis-responsive">
            <div style={{display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div
                style={{
                  border: "6px solid #f6ee0a",
                  borderRadius: "12px",
                  overflow: "hidden",
                  position: "relative",
                  backgroundColor: "#000",
                  width: "100%"
                }}
              >
                <VideoJsPlayer
                  ref={videoRef}
                  src="/video.mp4"
                  controls
                  poster="https://c.animaapp.com/mfdeqp21Tnw2ir/img/-video-16-9.png"
                  style={{ display: "block", margin: "auto" }}
                />
                
                {/* Top overlay with counters */}
                <div
                  style={{
                    position: "absolute",
                    top: "12px",
                    left: "12px",
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    display: "flex",
                    gap: "16px",
                    fontSize: "14px",
                    fontWeight: 500
                  }}
                >
                  <span style={{ color: "#0d1dfb" }}>Motion: 0</span>
                  <span style={{ color: "#fc1114" }}>Invalid: 0</span>
                </div>

                {/* Bottom controls */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "12px",
                    left: "12px",
                    right: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    color: "white"
                  }}
                >
                </div>
              </div>
            </div>
            <StyledSpeedControls>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {[8, 4, 2, 1.5, 1.25, 1, 0.8, 0.6, 0.5, 0.4, 0.3, 0.2].map(
                  (speedValue, index) => (
                    <Button
                      key={index}
                      size="small"
                      style={{ backgroundColor: speed === speedValue ? "#3399ff" : "#969aa3", color: "white", borderColor: speed === speedValue ? "#3399ff" : "#969aa3", fontWeight: 500, height: "32px" }}
                      onClick={() => handleSpeedChange(speedValue)}
                    >
                      {speedValue}x
                    </Button>
                  ),
                )}
              </div>
            </StyledSpeedControls>
            <div style={{ flex: "1", minWidth: "300px" }}>
              <Table
                dataSource={dataSource}
                columns={columns}
                pagination={false}
                bordered
                size="small"
                style={{ fontSize: "14px" }}
                scroll={{ x: 800 }}
              />
            </div>
          </StyledVideoTableRow>
          <StyledBottomActions>
            <Button size="large" style={{ minWidth: "100px", height: "40px" }}>Cancel</Button>
            <Button type="primary" size="large" style={{ minWidth: "100px", height: "40px", backgroundColor: "#1890ff", borderColor: "#1890ff" }}>Register</Button>
          </StyledBottomActions>
        </StyledMain>
        <VideoThumbnailCapture videoRef={videoRef} />
      </AnalysisContainer>
    </StyledContainer>
  );
};
