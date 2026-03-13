const axios = require('axios');

const apiRequest = async (req, res) => {

    try {
        const { method, url, body, headers, params } = req.body;

        if (!method || !url) {
            return res.status(400).json({
                message: "Method or url are not provided!"
            })
        }

        const startTime = Date.now();

        const response = await axios({
            method,
            url,
            headers,
            data: body,
            params
        });

        const runtime = Date.now() - startTime;

        const responseSize =
            (Buffer.byteLength(JSON.stringify(response.data)) / 1024).toFixed(2) + " KB";
        res.json({
            status: response.status,
            headers: response.headers,
            data: response.data,
            runtime: runtime + " ms",
            responseSize: responseSize
        });
    } catch (error) {

        if (error.response) {
            return res.json({
                status: error.response.status,
                headers: error.response.headers,
                data: error.response.data
            })
        }

        res.status(500).json({
            message: "Cannot hit the endpoint",
            error: error.message
        });

    }

}

module.exports = apiRequest;