import "../styles/interface.css";
import { Container, Row, Col, Button } from "react-bootstrap";
import { useState } from "react";
import redBalloon from "../img/balloons/red_balloon.png";
import pinkBalloon from "../img/balloons/pink_balloon.png";

function Interface({ player }) {
  const [balloonCount, setBalloonCount] = useState(0);
  return (
    <div className="interface">
      <Container>
        <Row className="justify-content-center">
          <Col className="col-md-auto">
            <img style={{ maxHeight: "45px" }} src={redBalloon} />
          </Col>
          <Col className="col-md-auto">
            <img style={{ maxHeight: "45px" }} src={redBalloon} />
          </Col>
          <Col></Col>
        </Row>
        <Row>
          <Col>Buying Balloons: {balloonCount}</Col>
          <Col>
            <Button>Buy Bulloons</Button>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default Interface;
