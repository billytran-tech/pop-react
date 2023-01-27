import logo from './logo.svg';
import './App.css';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Arena from './components/Arena';
import Interface from './components/Interface';


function App() {
  const [playing, setPlaying] = useState(false);
  const [betting, setBetting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [balloons, setBalloons] = useState(0);
  const [bet, setBet] = useState(0);
  const [player, setPlayer] = useState(0);
  const [credits, setCredits] = useState(0);

  return (
    <div className="App">
      <Navbar />
      <Sidebar />
      <Arena />
      <Interface />
    </div>
  );
}

export default App;
