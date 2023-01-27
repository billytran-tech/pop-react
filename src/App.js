import logo from './logo.svg';
import './App.css';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Arena from './components/Arena';
import Interface from './components/Interface';


function App() {
  return (
    <div className="App">
      <Navbar />
      <Sidebar />
      <Arena />
      {/* <Interface /> */}
    </div>
  );
}

export default App;
