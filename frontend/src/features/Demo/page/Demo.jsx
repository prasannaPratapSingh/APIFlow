import React from 'react'


import "./style.scss"
import { useNavigate } from 'react-router'

const Demo = () => {

    const navigate = useNavigate();

    return (
        <>
                <div className="div">
                    Welcome to the demo page!
                </div>
                <button className='.button'
                    onClick={() => navigate("/visualizer")}
                >
                    Open Visualizer!
                </button>
        </>
    )
}

export default Demo