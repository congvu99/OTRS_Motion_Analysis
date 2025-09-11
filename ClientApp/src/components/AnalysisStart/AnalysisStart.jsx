import {
  DeleteOutlined,
  PlayCircleOutlined,
  StopOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { Button, Card, Table, Typography, Input } from "antd";
import React from "react";
import VideoJsPlayer from "react-video-js-player";
import styled from "styled-components";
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
  const [motionCount, setMotionCount] = React.useState(0);
  const [invalidCount, setInvalidCount] = React.useState(0);
  const [highlight, setHighlight] = React.useState(""); // "motion" | "invalid" | ""
  const [tableData, setTableData] = React.useState(dataSource);
  const [isPlaying, setIsPlaying] = React.useState(false);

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

  // Editable Remark
  const handleRemarkChange = (value, key) => {
    setTableData(prev =>
      prev.map(row =>
        row.key === key ? { ...row, remark: value } : row
      )
    );
  };

  // Editable Motion Element
  const handleMotionElementChange = (value, key) => {
    setTableData(prev =>
      prev.map(row =>
        row.key === key ? { ...row, motionElement: value } : row
      )
    );
  };

  // Table columns with editable Remark and Motion Element
  const editableColumns = columns.map(col => {
    if (col.dataIndex === "remark") {
      return {
        ...col,
        render: (text, record) => (
          <Input
            value={text}
            size="small"
            onChange={e => handleRemarkChange(e.target.value, record.key)}
            style={{ minWidth: 60 }}
          />
        ),
      };
    }
    if (col.dataIndex === "motionElement") {
      return {
        ...col,
        render: (text, record) => (
          <Input
            value={text}
            size="small"
            onChange={e => handleMotionElementChange(e.target.value, record.key)}
            style={{ minWidth: 120 }}
          />
        ),
      };
    }
    return col;
  });

  // Handlers for counter clicks
  const handleMotionRightClick = (e) => {
    e.preventDefault();
    setMotionCount(c => c + 1);
    setHighlight("motion");
  };

  const handleInvalidLeftClick = () => {
    setInvalidCount(c => c + 1);
    setHighlight("invalid");
  };

  // Add "No action" row when video starts playing
  const handlePlayerPlay = () => {
    setIsPlaying(true);
    if (videoRef.current && videoRef.current.player) {
      const currentTime = videoRef.current.player.currentTime().toFixed(2);
      setTableData(prev => [
        ...prev,
        {
          key: (prev.length + 1).toString(),
          no: (prev.length + 1).toString(),
          motionElement: "No action",
          remark: "",
          standard: "",
          start: currentTime,
          element: currentTime,
          motion: "0",
          invalid: "0",
        },
      ]);
    }
  };

  // Remove border when paused
  const handlePlayerPause = () => {
    setIsPlaying(false);
  };

  // Update last row's Motion/Invalid when highlight changes
  React.useEffect(() => {
    if (!highlight) return;
    setTableData(prev => {
      if (prev.length === 0) return prev;
      const lastIdx = prev.length - 1;
      const lastRow = prev[lastIdx];
      if (highlight === "motion") {
        return [
          ...prev.slice(0, lastIdx),
          { ...lastRow, motion: (parseInt(lastRow.motion) + 1).toString() },
        ];
      }
      if (highlight === "invalid") {
        return [
          ...prev.slice(0, lastIdx),
          { ...lastRow, invalid: (parseInt(lastRow.invalid) + 1).toString() },
        ];
      }
      return prev;
    });
    // eslint-disable-next-line
  }, [highlight]);

  // Persist highlight and count until other button is clicked
  React.useEffect(() => {
    const handleDocumentClick = (e) => {
      if (e.button === 0 && isPlaying) {
        setHighlight(prev => {
          if (prev === "motion") {
            return "";
          } else {
            setMotionCount(c => c + 1);
            return "motion";
          }
        });
      }
    };
    const handleDocumentRightClick = (e) => {
      if (!isPlaying) return;
      e.preventDefault();
      setHighlight(prev => {
        if (prev === "invalid") {
          return "";
        } else {
          setInvalidCount(c => c + 1);
          return "invalid";
        }
      });
    };
    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("contextmenu", handleDocumentRightClick);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("contextmenu", handleDocumentRightClick);
    };
  }, [isPlaying]);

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
                  border: isPlaying
                    ? highlight === "motion"
                      ? "6px solid #0d1dfb"
                      : highlight === "invalid"
                      ? "6px solid #fc1114"
                      : "6px solid #f6ee0a"
                    : "none",
                  borderRadius: "12px",
                  overflow: "hidden",
                  position: "relative",
                  backgroundColor: "#000",
                  width: "100%",
                  transition: "border 0.2s"
                }}
                tabIndex={0}
              >
                <VideoJsPlayer
                  ref={videoRef}
                  src="/video.mp4"
                  controls
                  poster="https://c.animaapp.com/mfdeqp21Tnw2ir/img/-video-16-9.png"
                  style={{ display: "block", margin: "auto" }}
                  onPlay={handlePlayerPlay}
                  onPause={handlePlayerPause}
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
                    fontWeight: 500,
                    zIndex: 2
                  }}
                >
                  <span
                    style={{
                      color: "#0d1dfb",
                      border: highlight === "motion" && isPlaying ? "2px solid #0d1dfb" : "2px solid transparent",
                      borderRadius: 4,
                      padding: "2px 8px",
                      transition: "border 0.2s"
                    }}
                  >
                    Motion: {motionCount}
                  </span>
                  <span
                    style={{
                      color: "#fc1114",
                      border: highlight === "invalid" && isPlaying ? "2px solid #fc1114" : "2px solid transparent",
                      borderRadius: 4,
                      padding: "2px 8px",
                      transition: "border 0.2s"
                    }}
                  >
                    Invalid: {invalidCount}
                  </span>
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
                dataSource={tableData}
                columns={editableColumns}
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
