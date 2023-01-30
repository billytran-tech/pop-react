import { useEffect, useState } from 'react';
import '../styles/arena.css';


function Arena() {

  const [board, setBoard] = useState()

  useEffect(()=> {
    if(!board) {
      let temp = document.getElementById("board")
      setBoard(temp)
    }  
  },[])

    // const coordinates = temp.getBoundingClientRect();

  
  
  



  return (
    <div className="arena">
      <div id="board">
        <div id="test"></div>
      </div>
    </div>
  );
}

export default Arena;