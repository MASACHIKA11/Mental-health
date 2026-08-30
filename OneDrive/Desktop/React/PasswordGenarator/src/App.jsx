import { useState, useCallback } from 'react'

function App() {
  const [length, setLentgh] = useState(8)
  const [num ,setNum] = useState(false)
  const [chara, srtChara] = useState(false)
  const [password, setPassword] = useState("")
  
  const passwordGenerator = useCallback(() => {
    let pass = ""
    let str = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
    if(num) str += "0123456789"
    if(chara) str += "!@#$%^&*_+"

    for (let i = 0; i < length; i++) {
      let char = Math.floor(Math.random() * str.length)
      pass += str.charAt(char)
    }

    setPassword(pass)

  }, [length, num, chara])

  return (
    <>
      <div className='w-full max-w-lg mx-auto shadow-md rounded-lg px-5 py-5 my-8 text-amber-100 bg-gray-700'>
        <h1 className='text-amber-100 text-center text-lg font-bold mb-6'>Password Generator</h1>
        
        <div className='flex shadow-lg rounded-xl overflow-hidden mb-8 bg-white'>
          <input 
            type="text"
            value={password}
            className='outline-none w-full py-4 px-6 bg-white text-black text-lg font-mono border-r border-gray-200 focus:border-amber-400 focus:outline-none'
            placeholder='Your secure password will appear here...'
            readOnly
          />
          <button 
            className='bg-amber-500 hover:bg-amber-600 active:bg-amber-700 outline-none px-6 py-4 shrink-0 text-xl font-bold text-white transition-all duration-200'
            onClick={passwordGenerator}
          >
            Generate 🔑
          </button>
        </div>

        <div className='bg-gray-800 rounded-xl p-6 mb-6 shadow-lg'>
          <div className='flex items-center justify-between mb-4'>
            <label className='text-xl font-semibold text-amber-100'>Password Length</label>
            <span className='text-2xl font-bold text-amber-300'>{length}</span>
          </div>
          <input
            type="range"
            min={6}
            max={50}
            step={1}
            value={length}
            onChange={(e) => setLentgh(parseInt(e.target.value))}
            className='w-full h-3 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-amber-500 hover:accent-amber-400 transition-all'
          />
        </div>

        <div className='bg-gray-800 rounded-xl p-6 mb-8 shadow-lg'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='flex items-center gap-3'>
              <input
                type="checkbox"
                id='numInput'
                checked={num}
                onChange={(e) => setNum(e.target.checked)}
                className='w-6 h-6 accent-amber-500 rounded-lg text-lg'
              />
              <label htmlFor='numInput' className='text-lg font-medium text-amber-100'>Include Numbers 0-9</label>
            </div>
            <div className='flex items-center gap-3'>
              <input
                type="checkbox"
                id='charInput'
                checked={chara}
                onChange={(e) => srtChara(e.target.checked)}
                className='w-6 h-6 accent-amber-500 rounded-lg text-lg'
              />
              <label htmlFor='charInput' className='text-lg font-medium text-amber-100'>Include Symbols !@#$%</label>
            </div>
          </div>
        </div>

        {/* <button
          className='w-full py-4 px-6 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 active:from-amber-700 active:to-amber-800 text-xl font-bold text-white rounded-2xl shadow-2xl transition-all duration-300 transform hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-amber-300'
          onClick={passwordGenerator}
        >
          🎯 Generate Secure Password
        </button> */}
      </div>
    </>
  )
}

export default App
