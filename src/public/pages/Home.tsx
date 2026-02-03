import { useEffect } from "react"
import { client } from "../../client"
import { useNavigate } from "react-router"

export default function Home() {

    const navigate = useNavigate()

    useEffect(() => {
        const res = client.api.me.post()
        res.then(r => {
            console.log(r)
            if (r.status === 200) {
                navigate('/backoffice')
            } else {
                navigate('/login')
            }
        })
    }, [])


    return (
        <div>
            <h1>Home</h1>
        </div>
    )
}