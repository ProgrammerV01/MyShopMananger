'use client'

import { useActionState, useEffect, useState } from "react"
import  {loginAction,signUpAction} from "./actions"
import Link from "next/link";
import en from "i18n-iso-countries/langs/en.json";
import countries from "i18n-iso-countries";

import clsx from "clsx";
countries.registerLocale(en);
const countryOptions = Object.entries(countries.getNames("en")).map(
  ([code, name]) => ({ code, name })
);
export default function SignUpForm(){
    const [consent,setConsent]=useState(false);
    const [pass,setPass]=useState("");
    const [confirm,setConfirm]=useState(true);
    
    const [error,callAction,isPending]=useActionState(signUpAction,null)
    return (
<form action={callAction} className="border-4 flex  gap-5 flex-col bg-gray-800 p-10 border-4 border-white text-white md:justify-around justify-center items-center ">
<div className="flex flex-col items-center justify-center p-5 gap-2"><label htmlFor="user_id" >User Id:</label><input  name="user_id" id="user_id" className="border-2 border-white" type="text"></input>
</div><fieldset className="border-2 p-5">
<legend>Set your Passowrd :</legend>



<div className="flex flex-col items-center justify-center p-5 gap-2"><label htmlFor="user_password" >Password:</label>
<input id="user_password" onChange={(e)=>{if(pass.length>8)setPass(e.target.value
)

}} name="user_password" required className={clsx("border-2 border-white",{


})} type="password" minLength={8}></input>
</div>
<div className="flex flex-col items-center justify-center p-5 gap-2"><label htmlFor="confirm" >Confirm:</label>
<input id="confirm" name="confirm" onChange={(e)=>{if(e.target.value.length>8&&e.target.value===pass)setConfirm(true)
else{
setConfirm(false)
}
}} required className="border-2 border-white" type="password" minLength={8}></input>
</div>
</fieldset>
<div className="flex flex-col items-center justify-center p-5 gap-2"><label htmlFor="association" >Association's name:</label>
<input id="association" name="association" required className="border-2 border-white" type="Text" minLength={1}></input>
</div>
<div className="flex flex-col items-center justify-center p-5 gap-2"><label className="flex flex-col items-center justify-center p-5 gap-2">Email:<input type="email" name="email" required className="border-2 border-white"minLength={10}></input></label></div>
    <div><label  className="flex flex-row gap-5 items-center justify-center">Do you consent to let us use your data?<input onChange={()=>{
        setConsent(!consent)
    }}type="checkbox" name="consent" id="consent" className="hover:bg-green-500 w-5 h-5"
    ></input>
    <span><Link href="/AboutUs/dataUsage" className="hover:text-blue-700 hover:underline">How do use your data?</Link></span>
    </label></div>
    {consent?(
<div className="flex flex-col items-center justify-center p-3 gap-2"><hr className="w-full m-5"></hr><h3 className="text-bold text-4xl mb-10">Mandatory fields:</h3><label htmlFor="country" >Country:</label>
<select className="border-2 text-gray-700 bg-white flex flex-col items-center justify-center w-[30%]"><option className="self-center">Default value</option>
    {countryOptions.map(ct=>{
        return (<option className="bg-white text-gray-700 text-center p-5 w-[30%]" value={ct.name} key={ct.code+"-"+ct.name}>{ct.name}</option>)
    })}
    </select>
    <label  className="flex flex-col items-center justify-center p-5 gap-2">Postal code:<input type="text" minLength={4} className="border-2 border-white"></input></label>
    </div>
    ):(<div></div>)}
<button type="submit" className={clsx("p-5 hover:text-black hover:border-black border-3 border-white",{

    "disable":confirm===false
})}>Submit</button>
</form>

    )
}