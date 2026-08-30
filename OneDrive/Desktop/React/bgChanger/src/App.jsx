import { useState } from "react"

function App() {
  const [color, setColor] = useState("olive")

  return (
    <> 
      <div className="w-full h-screen duration-200"
      style={{backgroundColor: color}}
      >
        <div className="fixed flex flex-wrap justify-center bottom-12 inset-x-0 px-2">
          <div className="flex flex-wrap justify-center gap-3 shadow-lg bg-amber-50 px-3 py-2 rounded-3xl">

            <button
            onClick={() => setColor("#561c24")} 
            className="outlien-none py-1 px-4 rounded-full text-white"
            style={{backgroundColor:"#561c24"}}
            >Red</button>
            <button
            onClick={() => setColor("#1a3f75")} 
            className="outlien-none py-1 px-4 rounded-full text-white"
            style={{backgroundColor:"#1a3f75"}}
            >Blue</button>
            <button
            onClick={() => setColor("#d3a376")} 
            className="outlien-none py-1 px-4 rounded-full text-white"
            style={{backgroundColor:"#d3a376"}}
            >Khaki</button>
            <button
            onClick={() => setColor("#262323")} 
            className="outlien-none py-1 px-4 rounded-full text-white"
            style={{backgroundColor:"#262323"}}
            >Black</button>
            <button
            onClick={() => setColor("#3e2522")} 
            className="outlien-none py-1 px-4 rounded-full text-white"
            style={{backgroundColor:"#3e2522"}}
            >Brown</button>
            <button
            onClick={() => setColor("#a56abd")} 
            className="outlien-none py-1 px-4 rounded-full text-white"
            style={{backgroundColor:"#a56abd"}}
            >Violet</button>
            <button
            onClick={() => setColor("#857a9e")} 
            className="outlien-none py-1 px-4 rounded-full text-white"
            style={{backgroundColor:"#857a9e"}}
            >Plum</button>
            <button
            onClick={() => setColor("#163832")} 
            className="outlien-none py-1 px-4 rounded-full text-white"
            style={{backgroundColor:"#163832"}}
            >Green</button>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
