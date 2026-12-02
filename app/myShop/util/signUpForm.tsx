'use client'

import { useActionState } from "react"
import  {loginAction} from "./actions"
export default function SignUpForm(){
    const [error,formAction,isPending]=useActionState(loginAction,null)
    return (
<form action={formAction} className="border-4 flex  gap-5 flex-col bg-gray-800 p-10 border-4 border-white text-white md:justify-around justify-center items-center ">
<div className="flex flex-col items-center justify-center p-5 gap-2"><label htmlFor="user_id" >User Id:</label><input autoComplete="username" name="user_id" id="user_id" className="border-2 border-white" type="text"></input>
</div><div className="flex flex-col items-center justify-center p-5 gap-2"><label htmlFor="user_password" >Password:</label>
<input id="user_password" name="user_password" required className="border-2 border-white" autoComplete="current-password" type="password" minLength={8}></input>
</div>

<button type="submit" className="p-5 hover:text-black hover:border-black border-3 border-white">Submit</button>
</form>

    )
}