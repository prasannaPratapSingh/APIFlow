import React from 'react'

import { BrowserRouter, Routes, Route } from "react-router";
import Visualizer from './features/visualizerHome/pages/Visualizer';
import Demo from './features/Demo/page/Demo'

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path='/visualizer' element={<Visualizer/>}></Route>
                <Route path='/' element={<Demo/>} ></Route>
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes