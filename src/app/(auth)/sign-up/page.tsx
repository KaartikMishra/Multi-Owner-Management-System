'use client'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useDebounceCallback} from 'usehooks-ts'
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { signUpSchema } from "@/schemas/signUpSchema"
import { sign } from "crypto"
import axios, { AxiosError } from 'axios'
import { set } from "mongoose"
import { ApiResponse } from "@/types/ApiResponse"
import { Loader2 } from "lucide-react"
import { Form , FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"


const page = () => {
    const [username, setUsername] = useState('')
    const [usernameMessage, setUsernameMessage] = useState('')
    const [isCheckingUsername, setIsCheckingUsername] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const debounced = useDebounceCallback(setUsername, 300)
    const router = useRouter()

    //zod implementatiion :)
    const form = useForm<z.infer<typeof signUpSchema>>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            username: '',
            email: '',
            password: ''
        },
    })

    useEffect(() => {
        const checkUsernameUnique = async () => {
            if (username) {
                setIsCheckingUsername(true)
                setUsernameMessage('')
                try {
                    const response = await axios.get(`/api/check-username-unique?username=${username}`)
                    setUsernameMessage(response.data.message)
                }
                catch (error) {
                    const axiosError = error as AxiosError<ApiResponse>
                    setUsernameMessage(
                        axiosError.response?.data.message ?? "Error checking username"
                    )
                } finally {
                    setIsCheckingUsername(false)
                }
            }
        }
        checkUsernameUnique()
    }, [username])

    const onSubmit = async (data: z.infer<typeof signUpSchema>) => {
        setIsSubmitting(true)
        try {
            const response = await axios.post<ApiResponse>('/api/sign-up', data)
            toast.success(response.data.message)
            router.replace(`/verify/${username}`)
            setIsSubmitting(false)
        }
        catch (error) {
            console.error("Error in signup of user", error)
            const axiosError = error as AxiosError<ApiResponse>
            let errorMessage = axiosError.response?.data.message
            toast.error("Signup failed", {
                description: errorMessage,
            })
            setIsSubmitting(false)
        }
    }
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
  <div className="w-full max-w-md space-y-6 rounded-xl bg-white p-8 shadow-lg">
    
    <div className="text-center">
      <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-gray-900">
        Management system
      </h1>

      <p className="text-sm text-gray-600">
        Sign up to start your fitness journey with us
      </p>
    </div>
    
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

    <FormField
      control={form.control}
      name="username"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Username</FormLabel>

          <FormControl>
            <Input {...field} placeholder="Enter Username"autoComplete="off"
            onChange={(e) => {
                field.onChange(e)
                debounced(e.target.value)
            }}
            />
          </FormControl>
             {isCheckingUsername && <Loader2
             className="animate-spin" />}
          <FormDescription>
            Provide a concise title for your bug report.
          </FormDescription>

          <FormMessage />
        </FormItem>
      )}
    />
<FormField
      control={form.control}
      name="email"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Email</FormLabel>

          <FormControl>
            <Input {...field} placeholder="Enter Valid Email"autoComplete="off"/>
          </FormControl>

          <FormDescription>
            Provide a concise title for your bug report.
          </FormDescription>

          <FormMessage />
        </FormItem>
      )}
    />
    <FormField
      control={form.control}
      name="password"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Password</FormLabel>

          <FormControl>
            <Input {...field} placeholder="Enter Password"autoComplete="off"/>
          </FormControl>

          <FormDescription>
            Provide a concise title for your bug report.
          </FormDescription>

          <FormMessage />
        </FormItem>
      )}
    />
    <Button type="submit" aria-disabled={isSubmitting}>
       {
        isSubmitting ? (
            <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin"/> please wait
            </>
        ) : ('signup')
       }
    </Button>
  </form>
</Form>
<div className="text-center mt-4">
    <p>
        Already a member?{' '}
        <Link href="/sign-in" className="text-blue-600 honver:text-blue-800">
        sign in
        </Link>
    </p>
</div>
  </div>
</div>

    )
}

export default page