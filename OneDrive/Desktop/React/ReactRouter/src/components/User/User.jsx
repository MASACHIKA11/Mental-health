import React from 'react'
import { useParams } from 'react-router-dom'

function User() {
    const {userid} = useParams()
  return (
    <div className='p-7 text-3xl text-center my-0.5 bg-purple-500  '>
      User: {userid}
    </div>
  )
}

export default User
